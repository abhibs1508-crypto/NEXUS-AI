import axios from 'axios';
import { prisma } from '../src/config/database';
import { app } from '../src/app';
import http from 'http';

async function runEndToEndVerification() {
  console.log('====================================================');
  console.log('NEXUS AI RUNTIME PIPELINE VERIFICATION');
  console.log('====================================================');

  // 1. Start Backend Server on a test port
  const PORT = 4099;
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(PORT, () => {
      console.log(`[PASS] Backend Express Gateway running on port ${PORT}`);
      resolve();
    });
  });

  const api = axios.create({
    baseURL: `http://localhost:${PORT}/api/v1`,
    validateStatus: () => true, // capture all status codes
  });

  try {
    // 2. Healthcheck
    const healthRes = await api.get('/health');
    console.log(`[VERIFY 1] GET /health Status:`, healthRes.status, healthRes.data);
    if (healthRes.status !== 200) throw new Error('Healthcheck failed');

    // 3. User Registration Flow
    const testEmail = `enterprise.admin.${Date.now()}@acmeglobal.com`;
    const testSlug = `acme-nexus-${Date.now()}`;
    const registerPayload = {
      organizationName: 'Acme Nexus Global',
      organizationSlug: testSlug,
      industry: 'Technology',
      size: '51-200',
      firstName: 'Sarah',
      lastName: 'Connor',
      email: testEmail,
      password: 'StrongP@ssw0rd2026!',
    };

    console.log(`\n[VERIFY 2] Submitting POST /api/v1/auth/register for: ${testEmail}...`);
    const regRes = await api.post('/auth/register', registerPayload);
    console.log(`Status:`, regRes.status);
    console.log(`Response Envelope:`, {
      success: regRes.data.success,
      message: regRes.data.message,
      userId: regRes.data.data?.user?.id,
      orgId: regRes.data.data?.user?.organization?.id,
      hasAccessToken: !!regRes.data.data?.tokens?.accessToken,
      hasRefreshToken: !!regRes.data.data?.tokens?.refreshToken,
    });

    if (regRes.status !== 201 || !regRes.data.success) {
      throw new Error(`Registration failed: ${JSON.stringify(regRes.data)}`);
    }

    const initialTokens = regRes.data.data.tokens;
    const orgId = regRes.data.data.user.organization.id;

    // 4. Verify Database Records
    console.log(`\n[VERIFY 3] Database Verification with Prisma...`);
    const dbOrg = await prisma.organization.findUnique({
      where: { id: orgId },
      include: { organizationSetting: true, features: true },
    });
    console.log(`Database Organization:`, {
      id: dbOrg?.id,
      name: dbOrg?.name,
      slug: dbOrg?.slug,
      isActive: dbOrg?.isActive,
      featuresCount: dbOrg?.features.length,
    });

    const dbUser = await prisma.user.findUnique({
      where: { email: testEmail },
      include: { userRoles: { include: { role: true } } },
    });
    console.log(`Database User:`, {
      id: dbUser?.id,
      email: dbUser?.email,
      status: dbUser?.status,
      assignedRoles: dbUser?.userRoles.map((ur) => ur.role.name),
    });

    if (!dbOrg || !dbUser) {
      throw new Error('Database records not found!');
    }

    // 5. Test Login Flow
    console.log(`\n[VERIFY 4] Submitting POST /api/v1/auth/login...`);
    const loginRes = await api.post('/auth/login', {
      email: testEmail,
      password: 'StrongP@ssw0rd2026!',
    });
    console.log(`Status:`, loginRes.status);
    console.log(`Login Response:`, {
      success: loginRes.data.success,
      userId: loginRes.data.data?.user?.id,
      roles: loginRes.data.data?.user?.roles,
      hasAccessToken: !!loginRes.data.data?.tokens?.accessToken,
    });

    if (loginRes.status !== 200) {
      throw new Error(`Login failed: ${JSON.stringify(loginRes.data)}`);
    }

    const loginAccessToken = loginRes.data.data.tokens.accessToken;
    const loginRefreshToken = loginRes.data.data.tokens.refreshToken;

    // 6. Test Protected Route with Bearer Token
    console.log(`\n[VERIFY 5] Testing Authenticated GET /api/v1/auth/me...`);
    const meRes = await api.get('/auth/me', {
      headers: {
        Authorization: `Bearer ${loginAccessToken}`,
      },
    });
    console.log(`Status:`, meRes.status);
    console.log(`Profile Retrieved:`, {
      email: meRes.data.data?.email,
      roles: meRes.data.data?.roles,
      permissionsCount: meRes.data.data?.permissions?.length,
    });

    if (meRes.status !== 200) {
      throw new Error(`Protected route failed: ${JSON.stringify(meRes.data)}`);
    }

    // 7. Test Token Rotation with Mutex Logic
    console.log(`\n[VERIFY 6] Testing POST /api/v1/auth/refresh-token...`);
    const refreshRes = await api.post('/auth/refresh-token', {
      refreshToken: loginRefreshToken,
    });
    console.log(`Status:`, refreshRes.status);
    console.log(`Rotated Response:`, {
      success: refreshRes.data.success,
      tokensReturned: !!refreshRes.data.data?.tokens,
      accessTokenRotated: !!refreshRes.data.data?.tokens?.accessToken,
      refreshTokenRotated: !!refreshRes.data.data?.tokens?.refreshToken,
    });

    if (refreshRes.status !== 200 || !refreshRes.data.data?.tokens?.accessToken) {
      throw new Error(`Token rotation failed: ${JSON.stringify(refreshRes.data)}`);
    }

    console.log('\n====================================================');
    console.log('✅ ALL RUNTIME VERIFICATION CHECKS PASSED SUCCESSFULLY!');
    console.log('====================================================');
  } catch (err: any) {
    console.error('\n❌ VERIFICATION FAILURE:', err.message);
    if (err.stack) console.error(err.stack);
    process.exitCode = 1;
  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runEndToEndVerification();
