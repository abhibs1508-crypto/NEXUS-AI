import { PrismaClient } from '@prisma/client';

async function testWithUrl(name: string, url: string) {
  console.log(`\nTesting Prisma with ${name}...`);
  const prisma = new PrismaClient({
    datasources: { db: { url } },
    log: ['error'],
  });

  const start = Date.now();
  try {
    const userCount = await prisma.user.count();
    console.log(`✅ [${name}] prisma.user.count() = ${userCount} in ${Date.now() - start}ms`);

    // Test a transaction
    const txStart = Date.now();
    const txRes = await prisma.$transaction(async (tx) => {
      return await tx.organization.count();
    });
    console.log(`✅ [${name}] $transaction = ${txRes} orgs in ${Date.now() - txStart}ms`);
  } catch (err: any) {
    console.log(`❌ [${name}] Failed in ${Date.now() - start}ms:`, err.message || err);
  } finally {
    await prisma.$disconnect();
  }
}

async function run() {
  await testWithUrl(
    '5432 + sslmode=require + connection_limit=5 + connect_timeout=15',
    'postgresql://postgres.nkkpnptqemctynevkget:9rz8j631AsNoNJ2O@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require&connection_limit=5&connect_timeout=15'
  );

  await testWithUrl(
    '6543 + pgbouncer=true + connection_limit=5 + connect_timeout=15',
    'postgresql://postgres.nkkpnptqemctynevkget:9rz8j631AsNoNJ2O@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=5&connect_timeout=15'
  );
}

run();
