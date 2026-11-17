import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

async function main() {
  console.log('Testing DIRECT_URL (port 5432)...');
  const pDirect = new PrismaClient({
    datasources: { db: { url: process.env.DIRECT_URL } },
  });
  try {
    for (let i = 0; i < 5; i++) {
      const c = await pDirect.user.count();
      console.log(`Direct Query ${i + 1}: count = ${c}`);
    }
    console.log('DIRECT_URL is 100% RELIABLE!');
  } catch (err: any) {
    console.error('Direct URL failed:', err.message);
  } finally {
    await pDirect.$disconnect();
  }

  console.log('\nTesting DATABASE_URL (port 6543)...');
  const pPooler = new PrismaClient({
    datasources: { db: { url: process.env.DATABASE_URL } },
  });
  try {
    for (let i = 0; i < 5; i++) {
      const c = await pPooler.user.count();
      console.log(`Pooler Query ${i + 1}: count = ${c}`);
    }
  } catch (err: any) {
    console.error('Pooler URL failed:', err.message);
  } finally {
    await pPooler.$disconnect();
  }
}

main();
