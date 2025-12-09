// Script to check existing Directus collections
// Run with: node scripts/check-directus-collections.js

const fetch = require('node-fetch');

const DIRECTUS_URL = 'http://183.82.117.36:8055';
const TOKEN = 'cUimaj67Q8tON16LYU917Qb08-cyZoha';

async function checkCollections() {
  console.log('🔍 Checking Directus collections...\n');
  
  try {
    const response = await fetch(`${DIRECTUS_URL}/collections`, {
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Connected to Directus successfully!');
      console.log(`📊 Total collections: ${data.data.length}\n`);
      
      // Check for our required collections
      const requiredCollections = [
        'Checkin_CheckOut_Log',
        'device_user_mapping',
        'Attendance',
        'sync_state'
      ];
      
      const existingCollections = data.data.map(col => col.collection);
      
      console.log('📋 Required collections status:');
      for (const collection of requiredCollections) {
        if (existingCollections.includes(collection)) {
          console.log(`✅ ${collection} - EXISTS`);
        } else {
          console.log(`❌ ${collection} - MISSING`);
        }
      }
      
      console.log('\n📝 All existing collections:');
      data.data.forEach((collection, index) => {
        console.log(`${index + 1}. ${collection.collection} (${collection.schema ? 'with schema' : 'no schema'})`);
      });
      
    } else {
      console.log('❌ Failed to connect to Directus');
      console.log(`Status: ${response.status} ${response.statusText}`);
      
      if (response.status === 401) {
        console.log('\n💡 Token might be expired. Try running:');
        console.log('node scripts/get-directus-token.js');
      }
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

checkCollections().catch(console.error);
