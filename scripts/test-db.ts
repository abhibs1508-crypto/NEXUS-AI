import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

async function main() {
  console.log('Testing DATABASE_URL...');
  const p1 = new PrismaClient();
  try {
    const c1 = await p1.organization.count();
    console.log('DATABASE_URL count:', c1);
  } catch (err: any) {
    console.error('DATABASE_URL error:', err.message);
  } finally {
    await p1.$disconnect();
  }

  console.log('\nTesting DIRECT_URL...');
  const p2 = new PrismaClient({
    datasources: { db: { url: process.env.DIRECT_URL } },
  });
  try {
    const c2 = await p2.organization.count();
    console.log('DIRECT_URL count:', c2);
  } catch (err: any) {
    console.error('DIRECT_URL error:', err.message);
  } finally {
    await p2.$disconnect();
  }
}

main();
