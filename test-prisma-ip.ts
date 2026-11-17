import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres.nkkpnptqemctynevkget:9rz8j631AsNoNJ2O@52.77.146.31:5432/postgres?sslmode=require&sslaccept=accept_invalid_certs',
    },
  },
});

async function main() {
  const count = await prisma.user.count();
  console.log('PRISMA SUCCESS WITH IP 52.77.146.31! Count =', count);
}

main().catch(console.error).finally(() => prisma.$disconnect());
