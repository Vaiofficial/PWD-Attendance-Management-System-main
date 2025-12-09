// Script to get a fresh Directus token
// Run with: node scripts/get-directus-token.js

const fetch = require('node-fetch');

const DIRECTUS_URL = 'http://183.82.117.36:8055';
const EMAIL = 'rnd@brihaspathi.com';
const PASSWORD = 'password';

async function getDirectusToken() {
  console.log('🔑 Getting fresh Directus token...');
  
  try {
    const response = await fetch(`${DIRECTUS_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: EMAIL,
        password: PASSWORD,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Login successful!');
      console.log('\n🔑 Your new token:');
      console.log(data.data.access_token);
      console.log('\n📝 Add this to your .env.local file:');
      console.log(`NEXT_PUBLIC_DIRECTUS_TOKEN=${data.data.access_token}`);
      console.log(`DIRECTUS_TOKEN=${data.data.access_token}`);
      
      return data.data.access_token;
    } else {
      const error = await response.text();
      console.log('❌ Login failed:', error);
      console.log('\n💡 Please check your credentials in the script');
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

async function testToken(token) {
  if (!token) return;
  
  console.log('\n🧪 Testing the new token...');
  
  try {
    const response = await fetch(`${DIRECTUS_URL}/collections`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Token is working!');
      console.log(`📊 Found ${data.data.length} collections`);
    } else {
      console.log('❌ Token test failed:', response.status, response.statusText);
    }
  } catch (error) {
    console.log('❌ Token test error:', error.message);
  }
}

async function main() {
  console.log('🚀 Directus Token Generator\n');
  
  const token = await getDirectusToken();
  await testToken(token);
  
  console.log('\n✨ Done!');
}

main().catch(console.error);
