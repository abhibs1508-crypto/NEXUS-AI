import { prisma } from '../src/config/database';

async function checkDb() {
  const users = await prisma.user.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      email: true,
      status: true,
      createdAt: true,
      organization: { select: { id: true, name: true, slug: true, domain: true } },
    },
  });

  console.log('Recent Users in DB:');
  console.log(JSON.stringify(users, null, 2));

  const orgs = await prisma.organization.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, slug: true, domain: true, isActive: true },
  });

  console.log('\nRecent Orgs in DB:');
  console.log(JSON.stringify(orgs, null, 2));

  await prisma.$disconnect();
}

checkDb().catch(console.error);
