import { PrismaClient } from '@prisma/client';

async function test() {
  const url = 'postgresql://postgres.nkkpnptqemctynevkget:9rz8j631AsNoNJ2O@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require&sslaccept=accept_invalid_certs';
  console.log('Testing Prisma with sslaccept=accept_invalid_certs...');
  const prisma = new PrismaClient({
    datasources: { db: { url } },
    log: ['query', 'info', 'warn', 'error'],
  });

  const start = Date.now();
  try {
    const userCount = await prisma.user.count();
    console.log(`✅ SUCCESS! user.count() = ${userCount} in ${Date.now() - start}ms`);
  } catch (e: any) {
    console.log(`❌ FAILED in ${Date.now() - start}ms:`, e.message);
  } finally {
    await prisma.$disconnect();
  }
}

test();
