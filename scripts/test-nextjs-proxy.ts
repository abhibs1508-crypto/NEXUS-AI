import axios from 'axios';

async function testNextJsProxy() {
  const client = axios.create({
    baseURL: 'http://localhost:3000/api/v1',
    validateStatus: () => true,
  });

  try {
    const res = await client.post('/auth/register', {
      organizationName: 'Acme Test Proxy',
      email: 'proxy.test@test.com',
      password: 'StrongP@ssword2026!',
    });
    console.log('Next.js Proxy Status:', res.status);
    console.log('Next.js Proxy Headers:', res.headers);
    console.log('Next.js Proxy Body:', res.data);
  } catch (err: any) {
    console.error('Next.js Proxy Error:', err.message);
  }
}

testNextJsProxy();
