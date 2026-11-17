import 'dotenv/config';
import axios from 'axios';
import { prisma } from './src/config/database';
import { jwtService } from './src/core/auth/jwt.service';
import crypto from 'crypto';

async function main() {
  console.log('Creating valid session for John Doe...');
  const user = await prisma.user.findFirst({
    where: { email: { contains: 'acme' } },
    include: {
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: {
                include: { permission: true },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    console.error('User not found');
    return;
  }

  const sessionId = crypto.randomUUID();
  const tokenFamily = crypto.randomUUID();
  const roles = user.userRoles.map((ur) => ur.role.name);
  const permissions = Array.from(
    new Set(user.userRoles.flatMap((ur) => ur.role.rolePermissions.map((rp) => rp.permission.name)))
  );

  const tokenPair = jwtService.generateTokenPair({
    userId: user.id,
    organizationId: user.organizationId,
    email: user.email,
    sessionId,
    tokenFamily,
    roles,
    permissions,
  });

  const refreshTokenHash = jwtService.hashToken(tokenPair.refreshToken);

  // Insert session into DB
  await prisma.userSession.create({
    data: {
      id: sessionId,
      userId: user.id,
      organizationId: user.organizationId,
      refreshTokenHash,
      tokenFamily,
      expiresAt: tokenPair.refreshExpiresAt,
      ipAddress: '127.0.0.1',
      userAgent: 'TestRunner',
    },
  });

  console.log('Session created! Token ready. Testing HRMS endpoints:');

  const client = axios.create({
    baseURL: 'http://127.0.0.1:4000/api/v1',
    headers: {
      Authorization: `Bearer ${tokenPair.accessToken}`,
      'X-Organization-Id': user.organizationId,
    },
  });

  // 1. GET /employees, /departments, /teams, /designations
  for (const ep of ['/employees', '/departments', '/teams', '/designations']) {
    try {
      const res = await client.get(ep);
      console.log(`✅ GET ${ep} -> HTTP ${res.status}: count = ${res.data.data.items.length}`);
    } catch (err: any) {
      console.log(`❌ GET ${ep} -> HTTP ${err.response?.status}:`, err.response?.data);
    }
  }

  // 2. Department Creation
  console.log('\n--- Testing Department Creation ---');
  let deptId = '';
  try {
    const dRes = await client.post('/departments', {
      name: `Engineering ${Date.now()}`,
      description: 'Core Software & AI Systems Engineering',
    });
    deptId = dRes.data.data.id;
    console.log('✅ Created Department:', dRes.data.data.name, 'ID:', deptId);
  } catch (err: any) {
    console.log('❌ Create Department failed:', err.response?.data || err.message);
  }

  // 3. Team Creation
  console.log('\n--- Testing Team Creation ---');
  let teamId = '';
  try {
    const tRes = await client.post('/teams', {
      departmentId: deptId,
      name: `Platform Infra Pod ${Date.now()}`,
      description: 'Cloud, Database & OS Core Engineering',
    });
    teamId = tRes.data.data.id;
    console.log('✅ Created Team:', tRes.data.data.name, 'ID:', teamId);
  } catch (err: any) {
    console.log('❌ Create Team failed:', err.response?.data || err.message);
  }

  // 4. Designation Creation
  console.log('\n--- Testing Designation Creation ---');
  let desigId = '';
  try {
    const dgRes = await client.post('/designations', {
      title: `Principal AI Engineer ${Date.now()}`,
      level: 5,
      description: 'L5 Staff/Principal AI Architecture Lead',
    });
    desigId = dgRes.data.data.id;
    console.log('✅ Created Designation:', dgRes.data.data.title, 'ID:', desigId);
  } catch (err: any) {
    console.log('❌ Create Designation failed:', err.response?.data || err.message);
  }

  // 5. Employee Creation
  console.log('\n--- Testing Employee Creation ---');
  let empId = '';
  try {
    const eRes = await client.post('/employees', {
      firstName: 'Sarah',
      lastName: 'Connor',
      email: `sarah.connor.${Date.now()}@acmeglobal.com`,
      departmentId: deptId,
      teamId: teamId,
      designationId: desigId,
      joiningDate: '2026-01-15',
      employmentType: 'FULL_TIME',
      status: 'ACTIVE',
    });
    empId = eRes.data.data.id;
    console.log('✅ Created Employee:', eRes.data.data.user.firstName, eRes.data.data.user.lastName, 'ID:', empId, 'Code:', eRes.data.data.employeeCode);
  } catch (err: any) {
    console.log('❌ Create Employee failed:', err.response?.data || err.message);
  }

  // 6. Employee Details / Profile
  console.log(`\n--- Testing GET /employees/${empId} ---`);
  try {
    const singleEmpRes = await client.get(`/employees/${empId}`);
    console.log('✅ GET Employee by ID:', singleEmpRes.data.data.user.email, singleEmpRes.data.data.department?.name);
  } catch (err: any) {
    console.log('❌ GET Employee by ID failed:', err.response?.data || err.message);
  }

  // 7. Re-verify GET /employees
  console.log('\n--- Re-verifying GET /employees ---');
  const finalEmpRes = await client.get('/employees');
  console.log(`✅ Final Employees Total: ${finalEmpRes.data.data.pagination.total}, items: ${finalEmpRes.data.data.items.length}`);

  await prisma.$disconnect();
}

main().catch(console.error);
