import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function test() {
  console.log('1. Testing simple query without explicit $connect...');
  const t0 = Date.now();
  const count = await prisma.user.count();
  console.log(`2. Simple query succeeded in ${Date.now() - t0}ms! Count:`, count);

  console.log('3. Now testing interactive $transaction...');
  const txStart = Date.now();
  const res = await prisma.$transaction(async (tx) => {
    console.log('Inside $transaction!');
    return await tx.user.count();
  }, {
    maxWait: 15000,
    timeout: 30000,
  });
  console.log(`4. Interactive transaction succeeded in ${Date.now() - txStart}ms! Result:`, res);
}

test()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
