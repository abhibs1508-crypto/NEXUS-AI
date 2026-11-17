import { performance } from 'perf_hooks';
import { prisma } from './src/config/database';
import { ALL_PERMISSIONS, DEFAULT_ROLE_TEMPLATES, SystemRole } from './src/core/rbac/rbac.constants';
import { DEFAULT_FEATURE_FLAGS } from './src/modules/features/features.constants';
import { passwordService } from './src/core/auth/password.service';
import { jwtService } from './src/core/auth/jwt.service';
import crypto from 'crypto';

async function benchmarkRegistration() {
  console.log('--- STARTING REGISTRATION TIMING BENCHMARK ---');
  const totalStart = performance.now();

  const testEmail = `perf.test.${Date.now()}@nexusai.test`;
  const testSlug = `perf-org-${Date.now()}`;
  const testOrgName = `Perf Test Org ${Date.now()}`;
  const testPassword = 'Password123!';

  // Step 0: Hash Password
  const hashStart = performance.now();
  const passwordHash = await passwordService.hashPassword(testPassword);
  const hashTime = performance.now() - hashStart;
  console.log(`[0] Password Hashing: ${hashTime.toFixed(2)}ms`);

  // We will trace the transaction operations individually
  const timings: Record<string, number> = {};

  try {
    await prisma.$transaction(async (tx) => {
      // Step A: Permission Seeding
      const t0 = performance.now();
      await tx.permission.createMany({
        data: ALL_PERMISSIONS.map((permDef) => ({
          name: permDef.name,
          module: permDef.module,
          action: permDef.action,
          description: permDef.description,
        })),
        skipDuplicates: true,
      });
      timings['Permission Seeding'] = performance.now() - t0;
      console.log(`[A] Permission Seeding: ${timings['Permission Seeding'].toFixed(2)}ms`);

      // Step B: Permission Mapping (findMany)
      const t1 = performance.now();
      const allPermissions = await tx.permission.findMany();
      const permissionMap = new Map<string, string>(
        allPermissions.map((p) => [p.name, p.id])
      );
      timings['Permission Mapping'] = performance.now() - t1;
      console.log(`[B] Permission Mapping: ${timings['Permission Mapping'].toFixed(2)}ms (Mapped ${allPermissions.length} permissions)`);

      // Step C: Organization Creation
      const t2 = performance.now();
      const organization = await tx.organization.create({
        data: {
          name: testOrgName,
          slug: testSlug,
          industry: 'Technology',
          size: '1-10',
          settings: { timezone: 'UTC' },
          isActive: true,
        },
      });
      timings['Organization Creation'] = performance.now() - t2;
      console.log(`[C] Organization Creation: ${timings['Organization Creation'].toFixed(2)}ms (Org ID: ${organization.id})`);

      // Step D: Feature Provisioning (Org Settings + Org Features)
      const t3 = performance.now();
      await tx.organizationSetting.create({
        data: {
          organizationId: organization.id,
          timezone: 'UTC',
          dateFormat: 'YYYY-MM-DD',
          currency: 'USD',
          language: 'en',
          theme: 'light',
        },
      });
      await tx.organizationFeature.createMany({
        data: DEFAULT_FEATURE_FLAGS.map((f) => ({
          organizationId: organization.id,
          featureKey: f.featureKey,
          isEnabled: f.defaultEnabled,
        })),
        skipDuplicates: true,
      });
      timings['Feature Provisioning'] = performance.now() - t3;
      console.log(`[D] Feature Provisioning: ${timings['Feature Provisioning'].toFixed(2)}ms`);

      // Step E: Role Provisioning
      const t4 = performance.now();
      let ownerRoleId = '';
      for (const roleTemplate of DEFAULT_ROLE_TEMPLATES) {
        const rStart = performance.now();
        const createdRole = await tx.role.create({
          data: {
            organizationId: organization.id,
            name: roleTemplate.name,
            description: roleTemplate.description,
            isSystem: roleTemplate.isSystem,
          },
        });
        if (roleTemplate.name === SystemRole.ORGANIZATION_OWNER) {
          ownerRoleId = createdRole.id;
        }

        const rolePermissionData: { roleId: string; permissionId: string }[] = [];
        for (const permName of roleTemplate.permissions) {
          const permId = permissionMap.get(permName);
          if (permId) {
            rolePermissionData.push({
              roleId: createdRole.id,
              permissionId: permId,
            });
          }
        }

        if (rolePermissionData.length > 0) {
          await tx.rolePermission.createMany({
            data: rolePermissionData,
            skipDuplicates: true,
          });
        }
        console.log(`    - Role ${roleTemplate.name}: ${(performance.now() - rStart).toFixed(2)}ms`);
      }
      timings['Role Provisioning'] = performance.now() - t4;
      console.log(`[E] Role Provisioning: ${timings['Role Provisioning'].toFixed(2)}ms`);

      // Step F: User Creation
      const t5 = performance.now();
      const createdUser = await tx.user.create({
        data: {
          organizationId: organization.id,
          email: testEmail,
          passwordHash,
          firstName: 'Benchmark',
          lastName: 'Tester',
          status: 'ACTIVE',
          lastLoginAt: new Date(),
        },
      });
      await tx.userRole.create({
        data: {
          userId: createdUser.id,
          roleId: ownerRoleId,
          assignedBy: createdUser.id,
        },
      });
      timings['User Creation'] = performance.now() - t5;
      console.log(`[F] User Creation: ${timings['User Creation'].toFixed(2)}ms (User ID: ${createdUser.id})`);

      // Step G: Graph Fetch
      const t6 = performance.now();
      await tx.user.findUniqueOrThrow({
        where: { id: createdUser.id },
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
      timings['Graph Fetch'] = performance.now() - t6;
      console.log(`[G] Graph Fetch: ${timings['Graph Fetch'].toFixed(2)}ms`);
    }, {
      maxWait: 10000,
      timeout: 60000,
    });

    // Step H: Token Generation
    const t7 = performance.now();
    const sessionId = crypto.randomUUID();
    const tokenFamily = crypto.randomUUID();
    const tokenPair = jwtService.generateTokenPair({
      userId: 'test-user',
      organizationId: 'test-org',
      email: testEmail,
      sessionId,
      tokenFamily,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ['*'],
    });
    timings['Token Generation'] = performance.now() - t7;
    console.log(`[H] Token Generation: ${timings['Token Generation'].toFixed(2)}ms`);

    const totalTime = performance.now() - totalStart;
    console.log('--- BENCHMARK COMPLETE ---');
    console.log(`Total Execution Time: ${totalTime.toFixed(2)}ms`);

    console.table(timings);
  } catch (err) {
    console.error('Benchmark error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

benchmarkRegistration();
