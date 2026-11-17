import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Client } = pg;

async function test(host) {
  const connString = `postgresql://postgres.nkkpnptqemctynevkget:9rz8j631AsNoNJ2O@${host}:5432/postgres?sslmode=require`;
  console.log(`Connecting to ${host}...`);
  const client = new Client({
    connectionString: connString,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 10000,
  });

  const start = Date.now();
  try {
    await client.connect();
    console.log(`[AUTH SUCCESS] Connected to ${host} in ${Date.now() - start}ms!`);
    const res = await client.query('SELECT count(*) FROM "User"');
    console.log(`Query result: ${res.rows[0].count} users (total ${Date.now() - start}ms)`);
    await client.end();
  } catch (err) {
    console.error(`[AUTH FAILED] ${host}:`, err.message);
    try { await client.end(); } catch (e) {}
  }
}

async function run() {
  await test('52.77.146.31');
  await test('aws-0-ap-southeast-1.pooler.supabase.com');
}

run();
