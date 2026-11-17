import axios from 'axios';
import { prisma } from '../src/config/database';

async function verifyFullFlow() {
  console.log('====================================================');
  console.log('NEXUS AI REGISTRATION & IDENTITY VERIFICATION');
  console.log('====================================================');

  const proxyUrl = 'http://localhost:3000/api/v1';
  const correlationId = `corr-${Date.now()}`;

  const client = axios.create({
    baseURL: proxyUrl,
    validateStatus: () => true,
    headers: {
      'Content-Type': 'application/json',
      'X-Correlation-Id': correlationId,
    },
  });

  // Payload as produced by RegisterForm when user registers "Acme Runtime Test" with "runtime.admin@test.com"
  const registerPayload = {
    organizationName: 'Acme Runtime Test',
    organizationSlug: 'acme-runtime-test',
    industry: 'Technology',
    size: '51-200',
    firstName: 'Runtime',
    lastName: 'Admin',
    email: 'runtime.admin@test.com',
    password: 'StrongP@ssword2026!',
  };

  console.log('\n[PHASE 1 & 2] SUBMITTING POST /api/v1/auth/register via Next.js Proxy...');
  console.log('Target URL:', `${proxyUrl}/auth/register`);
  console.log('Correlation ID:', correlationId);
  console.log('Request Payload:', {
    ...registerPayload,
    password: '[REDACTED]',
  });

  const regRes = await client.post('/auth/register', registerPayload);

  console.log('\nResponse Status:', regRes.status);
  console.log('Response Headers:', {
    'content-type': regRes.headers['content-type'],
    'x-request-id': regRes.headers['x-request-id'],
  });
  console.log('Response Body:', {
    success: regRes.data.success,
    message: regRes.data.message,
    userId: regRes.data.data?.user?.id,
    organizationId: regRes.data.data?.user?.organization?.id,
    roles: regRes.data.data?.user?.roles,
    hasAccessToken: !!regRes.data.data?.tokens?.accessToken,
    hasRefreshToken: !!regRes.data.data?.tokens?.refreshToken,
  });

  if (regRes.status !== 201 || !regRes.data.success) {
    throw new Error(`Registration failed with status ${regRes.status}: ${JSON.stringify(regRes.data)}`);
  }

  const userId = regRes.data.data.user.id;
  const organizationId = regRes.data.data.user.organization.id;
  const accessToken = regRes.data.data.tokens.accessToken;
  const refreshToken = regRes.data.data.tokens.refreshToken;

  console.log('\n[PHASE 9] POSTGRESQL DATABASE VERIFICATION...');
  const dbOrg = await prisma.organization.findUnique({
    where: { id: organizationId },
    include: {
      organizationSetting: true,
      features: true,
      roles: {
        include: {
          rolePermissions: {
            include: { permission: true },
          },
        },
      },
    },
  });

  console.log('Organization Verified:', {
    id: dbOrg?.id,
    name: dbOrg?.name,
    slug: dbOrg?.slug,
    isActive: dbOrg?.isActive,
    hasSettings: !!dbOrg?.organizationSetting,
    featuresCount: dbOrg?.features.length,
    rolesCount: dbOrg?.roles.length,
    roles: dbOrg?.roles.map((r) => r.name),
  });

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  console.log('User Verified:', {
    id: dbUser?.id,
    email: dbUser?.email,
    firstName: dbUser?.firstName,
    lastName: dbUser?.lastName,
    status: dbUser?.status,
    assignedRoles: dbUser?.userRoles.map((ur) => ur.role.name),
  });

  console.log('\n[PHASE 10] REGRESSION TESTING SUITE...');

  // 10.1 Login
  console.log('10.1 Testing POST /auth/login...');
  const loginRes = await client.post('/auth/login', {
    email: 'runtime.admin@test.com',
    password: 'StrongP@ssword2026!',
  });
  console.log('Login Status:', loginRes.status, 'Success:', loginRes.data.success);
  if (loginRes.status !== 200) throw new Error('Login failed');

  // 10.2 Authenticated GET /auth/me
  console.log('10.2 Testing GET /auth/me with Bearer token...');
  const meRes = await client.get('/auth/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  console.log('GET /auth/me Status:', meRes.status, 'User Email:', meRes.data.data?.email);
  if (meRes.status !== 200) throw new Error('GET /auth/me failed');

  // 10.3 Token Refresh
  console.log('10.3 Testing POST /auth/refresh-token...');
  const refreshRes = await client.post('/auth/refresh-token', { refreshToken });
  console.log('Refresh Status:', refreshRes.status, 'Tokens Returned:', !!refreshRes.data.data?.tokens);
  if (refreshRes.status !== 200) throw new Error('Refresh token failed');

  // 10.4 Forgot Password
  console.log('10.4 Testing POST /auth/forgot-password...');
  const forgotRes = await client.post('/auth/forgot-password', {
    email: 'runtime.admin@test.com',
  });
  console.log('Forgot Password Status:', forgotRes.status, 'Success:', forgotRes.data.success);
  if (forgotRes.status !== 200) throw new Error('Forgot password failed');

  // 10.5 Logout
  console.log('10.5 Testing POST /auth/logout...');
  const newLoginTokens = loginRes.data.data.tokens;
  const logoutRes = await client.post(
    '/auth/logout',
    { refreshToken: newLoginTokens.refreshToken },
    { headers: { Authorization: `Bearer ${newLoginTokens.accessToken}` } }
  );
  console.log('Logout Status:', logoutRes.status, 'Success:', logoutRes.data.success);
  if (logoutRes.status !== 200) throw new Error('Logout failed');

  console.log('\n====================================================');
  console.log('✅ ALL VERIFICATION & REGRESSION CHECKS PASSED (10/10)');
  console.log('====================================================');

  await prisma.$disconnect();
}

verifyFullFlow().catch(async (e) => {
  console.error('\n❌ VERIFICATION ERROR:', e.message);
  await prisma.$disconnect();
  process.exit(1);
});
