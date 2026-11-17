import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      organizationId: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  const orgs = await prisma.organization.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  const permCount = await prisma.permission.count();
  const roleCount = await prisma.role.count();
  const rolePermCount = await prisma.rolePermission.count();

  console.log('=== USERS ===');
  console.table(users);
  console.log('=== ORGANIZATIONS ===');
  console.table(orgs);
  console.log('=== COUNTS ===', { permCount, roleCount, rolePermCount });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
