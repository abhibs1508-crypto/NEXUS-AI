import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres.nkkpnptqemctynevkget:9rz8j631AsNoNJ2O@52.77.146.31:5432/postgres?sslmode=require&sslaccept=accept_invalid_certs',
    },
  },
});

async function main() {
  console.log('Testing interactive transaction with IP 52.77.146.31...');
  const start = Date.now();
  const result = await prisma.$transaction(async (tx) => {
    const userCount = await tx.user.count();
    const orgCount = await tx.organization.count();
    const deptCount = await tx.department.count();
    const teamCount = await tx.team.count();
    const desigCount = await tx.designation.count();
    const empCount = await tx.employee.count();
    return { userCount, orgCount, deptCount, teamCount, desigCount, empCount };
  });
  console.log(`✅ TRANSACTION SUCCEEDED in ${Date.now() - start}ms! Result:`, result);
}

main().catch(console.error).finally(() => prisma.$disconnect());
