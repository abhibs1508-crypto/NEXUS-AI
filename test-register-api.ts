import axios from 'axios';

async function testRegister() {
  const ts = Date.now();
  const payload = {
    firstName: 'Speed',
    lastName: 'Tester',
    email: `speedtester.${ts}@nexusai.test`,
    password: 'Password123!',
    organizationName: `SpeedCorp ${ts}`,
  };

  console.log(`Sending POST /api/v1/auth/register with email: ${payload.email}...`);
  const start = Date.now();
  try {
    const res = await axios.post('http://127.0.0.1:4000/api/v1/auth/register', payload, {
      timeout: 60000,
    });
    const duration = Date.now() - start;
    console.log(`✅ REGISTRATION SUCCESS in ${duration}ms! Status: ${res.status}`);
    console.log('Response data:', JSON.stringify(res.data, null, 2));
  } catch (err: any) {
    const duration = Date.now() - start;
    console.log(`❌ REGISTRATION FAILED in ${duration}ms!`);
    if (err.response) {
      console.log('Response Status:', err.response.status);
      console.log('Response Data:', JSON.stringify(err.response.data, null, 2));
    } else {
      console.log('Error message:', err.message);
    }
  }
}

testRegister();
