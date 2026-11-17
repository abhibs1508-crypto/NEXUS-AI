import { prisma } from '../src/config/database';

async function cleanup() {
  const emails = ['runtime.admin@test.com', 'runtime.admin2@test.com', 'proxy.test@test.com'];
  const orgSlugs = ['acme-runtime-test', 'acme-runtime-test-2'];

  for (const email of emails) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      await prisma.userSession.deleteMany({ where: { userId: user.id } });
      await prisma.userRole.deleteMany({ where: { userId: user.id } });
      await prisma.auditLog.deleteMany({ where: { userId: user.id } });
      await prisma.user.delete({ where: { id: user.id } });
      console.log(`Deleted user: ${email}`);
    }
  }

  for (const slug of orgSlugs) {
    const org = await prisma.organization.findUnique({ where: { slug } });
    if (org) {
      await prisma.organizationSetting.deleteMany({ where: { organizationId: org.id } });
      await prisma.organizationFeature.deleteMany({ where: { organizationId: org.id } });
      const roles = await prisma.role.findMany({ where: { organizationId: org.id } });
      for (const role of roles) {
        await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
      }
      await prisma.role.deleteMany({ where: { organizationId: org.id } });
      await prisma.auditLog.deleteMany({ where: { organizationId: org.id } });
      await prisma.organization.delete({ where: { id: org.id } });
      console.log(`Deleted organization: ${slug}`);
    }
  }

  await prisma.$disconnect();
}

cleanup().catch(console.error);
