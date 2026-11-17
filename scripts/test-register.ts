import dotenv from 'dotenv';
dotenv.config();

import { authService } from '../src/modules/auth/auth.service';

async function testRegister() {
  console.log('Testing authService.register...');
  try {
    const res = await authService.register(
      {
        organizationName: 'Acme Test Corp',
        organizationSlug: 'acme-test-' + Date.now(),
        firstName: 'John',
        lastName: 'Doe',
        email: `john.doe.${Date.now()}@acme.com`,
        password: 'Password123!@#',
        industry: 'Technology',
        size: '1-50',
      },
      { ipAddress: '127.0.0.1' }
    );
    console.log('REGISTER SUCCESS!', {
      userId: res.user.id,
      email: res.user.email,
      orgId: res.user.organization.id,
      tokens: {
        accessToken: res.tokens.accessToken?.slice(0, 20) + '...',
      },
    });
  } catch (err: any) {
    console.error('REGISTER FAILED:', err);
    if (err.stack) console.error(err.stack);
  } finally {
    process.exit(0);
  }
}

testRegister();
