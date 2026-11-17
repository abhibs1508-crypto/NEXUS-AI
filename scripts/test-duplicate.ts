import axios from 'axios';
import http from 'http';
import { app } from '../src/app';

async function testDuplicate() {
  const PORT = 4097;
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(PORT, resolve));

  const client = axios.create({
    baseURL: `http://localhost:${PORT}/api/v1`,
    validateStatus: () => true,
  });

  const payload = {
    organizationName: 'Acme Runtime Test',
    organizationSlug: 'acme-runtime-test',
    industry: 'Technology',
    size: '51-200',
    firstName: 'Runtime',
    lastName: 'Admin',
    email: 'runtime.admin@test.com',
    password: 'StrongP@ssword2026!',
  };

  const res = await client.post('/auth/register', payload);
  console.log('Duplicate submit response:', res.status, res.data);

  server.close();
}

testDuplicate().catch(console.error);
