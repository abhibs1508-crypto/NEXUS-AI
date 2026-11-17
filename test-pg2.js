import pg from 'pg';
const { Client } = pg;

async function test(port) {
  console.log(`Testing port ${port}...`);
  const client = new Client({
    user: 'postgres.nkkpnptqemctynevkget',
    password: '9rz8j631AsNoNJ2O',
    host: 'aws-0-ap-southeast-1.pooler.supabase.com',
    port: port,
    database: 'postgres',
    ssl: {
      rejectUnauthorized: false,
      servername: 'aws-0-ap-southeast-1.pooler.supabase.com',
    },
    connectionTimeoutMillis: 10000,
  });

  const start = Date.now();
  try {
    await client.connect();
    console.log(`✅ [PORT ${port}] Connected in ${Date.now() - start}ms!`);
    const res = await client.query('SELECT count(*) FROM users');
    console.log(`✅ [PORT ${port}] Query ok! Count = ${res.rows[0].count} in ${Date.now() - start}ms`);
    await client.end();
  } catch (e) {
    console.log(`❌ [PORT ${port}] Failed in ${Date.now() - start}ms:`, e.message);
    try { await client.end(); } catch (err) {}
  }
}

async function main() {
  await test(5432);
  await test(6543);
}

main();
