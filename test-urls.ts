import { PrismaClient } from '@prisma/client';

const candidates = [
  {
    name: 'Pooler 6543 (Transaction mode)',
    url: 'postgresql://postgres.nkkpnptqemctynevkget:9rz8j631AsNoNJ2O@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true',
  },
  {
    name: 'Pooler 5432 (Session mode)',
    url: 'postgresql://postgres.nkkpnptqemctynevkget:9rz8j631AsNoNJ2O@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require',
  },
  {
    name: 'Direct DB (5432)',
    url: 'postgresql://postgres:9rz8j631AsNoNJ2O@db.nkkpnptqemctynevkget.supabase.co:5432/postgres?sslmode=require',
  },
];

async function testAll() {
  for (const cand of candidates) {
    console.log(`\nTesting: ${cand.name}...`);
    const prisma = new PrismaClient({
      datasources: { db: { url: cand.url } },
    });
    const start = Date.now();
    try {
      const count = await prisma.user.count();
      console.log(`✅ SUCCESS for ${cand.name}! Count: ${count} in ${Date.now() - start}ms`);
    } catch (e) {
      console.log(`❌ FAILED for ${cand.name} in ${Date.now() - start}ms:`, e.message || e);
    } finally {
      await prisma.$disconnect();
    }
  }
}

testAll();
