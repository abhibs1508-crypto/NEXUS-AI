import axios from 'axios';
import http from 'http';
import { app } from '../src/app';

async function reproduce() {
  const PORT = 4098;
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(PORT, () => {
      console.log(`Test Express server listening on ${PORT}`);
      resolve();
    });
  });

  const client = axios.create({
    baseURL: `http://localhost:${PORT}/api/v1`,
    validateStatus: () => true,
  });

  // Test 1: Full payload with First Name "Runtime", Last Name "Admin"
  const payload1 = {
    organizationName: 'Acme Runtime Test',
    organizationSlug: 'acme-runtime-test',
    industry: 'Technology',
    size: '51-200',
    firstName: 'Runtime',
    lastName: 'Admin',
    email: 'runtime.admin@test.com',
    password: 'StrongP@ssword2026!',
  };

  console.log('\n--- TEST 1: Full registration with acme-runtime-test ---');
  const res1 = await client.post('/auth/register', payload1);
  console.log('Status:', res1.status);
  console.log('Headers:', res1.headers);
  console.log('Body:', JSON.stringify(res1.data, null, 2));

  // Test 2: What if payload has no firstName/lastName or missing fields?
  const payload2 = {
    organizationName: 'Acme Runtime Test',
    email: 'runtime.admin@test.com',
    password: 'StrongP@ssword2026!',
  };

  console.log('\n--- TEST 2: Payload without firstName/lastName ---');
  const res2 = await client.post('/auth/register', payload2);
  console.log('Status:', res2.status);
  console.log('Body:', JSON.stringify(res2.data, null, 2));

  // Test 3: What if organizationDomain is empty string ""?
  const payload3 = {
    organizationName: 'Acme Runtime Test 2',
    organizationSlug: 'acme-runtime-test-2',
    organizationDomain: '',
    industry: 'Technology',
    size: '51-200',
    firstName: 'Runtime',
    lastName: 'Admin',
    email: 'runtime.admin2@test.com',
    password: 'StrongP@ssword2026!',
  };

  console.log('\n--- TEST 3: Payload with empty domain "" ---');
  const res3 = await client.post('/auth/register', payload3);
  console.log('Status:', res3.status);
  console.log('Body:', JSON.stringify(res3.data, null, 2));

  server.close();
}

reproduce().catch(console.error);
