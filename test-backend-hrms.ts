import axios from 'axios';
import { prisma } from './src/config/database';
import { jwtService } from './src/core/auth/jwt.service';
import { SystemRole } from './src/core/rbac/rbac.constants';
import crypto from 'crypto';

async function testHrmsEndpoints() {
  console.log('=== TESTING BACKEND HRMS API ENDPOINTS ===');

  // 1. Get an existing active user and their organization
  const user = await prisma.user.findFirst({
    where: { status: 'ACTIVE' },
    include: {
      organization: true,
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    console.error('No active user found in database!');
    return;
  }

  console.log(`Found active user: ${user.email} (Org: ${user.organization.name}, ID: ${user.organizationId})`);

  // Extract roles and permissions
  const roles = user.userRoles.map((ur) => ur.role.name);
  const permissions = Array.from(
    new Set(user.userRoles.flatMap((ur) => ur.role.rolePermissions.map((rp) => rp.permission.name)))
  );

  console.log('User roles:', roles);
  console.log(`User has ${permissions.length} permissions.`);

  // Generate valid access token
  const sessionId = crypto.randomUUID();
  const tokenFamily = crypto.randomUUID();
  const tokenPair = jwtService.generateTokenPair({
    userId: user.id,
    organizationId: user.organizationId,
    email: user.email,
    sessionId,
    tokenFamily,
    roles,
    permissions,
  });

  const client = axios.create({
    baseURL: 'http://127.0.0.1:4000/api/v1',
    headers: {
      Authorization: `Bearer ${tokenPair.accessToken}`,
      'X-Organization-Id': user.organizationId,
      'Content-Type': 'application/json',
    },
  });

  const endpoints = [
    '/employees',
    '/departments',
    '/teams',
    '/designations',
  ];

  for (const ep of endpoints) {
    console.log(`\n--- Calling GET ${ep} ---`);
    const start = Date.now();
    try {
      const res = await client.get(ep);
      console.log(`✅ Status: ${res.status} (${Date.now() - start}ms)`);
      console.log('Response Payload:', JSON.stringify(res.data, null, 2).slice(0, 500));
    } catch (err: any) {
      console.log(`❌ Status: ${err.response?.status || 'Network Error'} (${Date.now() - start}ms)`);
      console.log('Error data:', JSON.stringify(err.response?.data || err.message, null, 2));
    }
  }

  await prisma.$disconnect();
}

testHrmsEndpoints().catch(console.error);
