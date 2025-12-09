// Test script for TimeWatch integration using the same auth pattern as existing codebase
// Run with: node scripts/test-timewatch-integration.js

const fetch = require('node-fetch');

// Use the same environment variables as the existing codebase
const DIRECTUS_URL = process.env.DIRECTUS_URL || 'http://183.82.117.36:8055';
const DIRECTUS_STATIC_TOKEN = process.env.NEXT_PUBLIC_DIRECTUS_TOKEN;

// Test TimeWatch API connection
async function testTimeWatchAPI() {
  console.log('🔍 Testing TimeWatch API connection...');
  
  try {
    const response = await fetch('http://183.82.117.36:7882/TimeWatchAPI/GetPunchData', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': 'T!meW@tch#123@',
      },
      body: JSON.stringify({
        FromDate: '2025-01-01T00:00:00Z',
        ToDate: '2025-01-15T23:59:59Z',
        DeviceID: '',
        UserID: '',
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ TimeWatch API connection successful');
      console.log(`📊 Response type: ${Array.isArray(data) ? 'Array' : typeof data}`);
      console.log(`📈 Data length: ${Array.isArray(data) ? data.length : 'N/A'}`);
      
      if (Array.isArray(data) && data.length > 0) {
        console.log('📝 Sample record:', JSON.stringify(data[0], null, 2));
      }
      return true;
    } else {
      console.log('❌ TimeWatch API connection failed');
      console.log(`Status: ${response.status} ${response.statusText}`);
      return false;
    }
  } catch (error) {
    console.log('❌ TimeWatch API error:', error.message);
    return false;
  }
}

// Test Directus connection using the same pattern as existing codebase
async function testDirectusConnection() {
  console.log('\n🔍 Testing Directus connection...');
  
  if (!DIRECTUS_STATIC_TOKEN) {
    console.log('❌ No Directus token found in environment variables');
    console.log('💡 Make sure NEXT_PUBLIC_DIRECTUS_TOKEN is set in your .env.local file');
    console.log('💡 Current value:', process.env.NEXT_PUBLIC_DIRECTUS_TOKEN ? 'Found' : 'Not found');
    return false;
  }

  try {
    // Test basic connection
    const basicResponse = await fetch(`${DIRECTUS_URL}/server/ping`);
    if (basicResponse.ok) {
      console.log('✅ Directus server is reachable');
    } else {
      console.log('❌ Directus server is not reachable');
      return false;
    }

    // Test with authentication
    const response = await fetch(`${DIRECTUS_URL}/collections`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DIRECTUS_STATIC_TOKEN}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Directus authentication successful');
      console.log(`📊 Found ${data.data.length} collections`);
      
      // Check for our required collections
      const requiredCollections = [
        'Checkin_CheckOut_Log',
        'device_user_mapping',
        'Attendance',
        'sync_state'
      ];
      
      const existingCollections = data.data.map(col => col.collection);
      
      console.log('\n📋 Required collections status:');
      for (const collection of requiredCollections) {
        if (existingCollections.includes(collection)) {
          console.log(`✅ ${collection} - EXISTS`);
        } else {
          console.log(`❌ ${collection} - MISSING`);
        }
      }
      
      return true;
    } else {
      console.log('❌ Directus authentication failed');
      console.log(`Status: ${response.status} ${response.statusText}`);
      return false;
    }
  } catch (error) {
    console.log('❌ Directus error:', error.message);
    return false;
  }
}

// Test our API endpoints
async function testOurAPI() {
  console.log('\n🔍 Testing our API endpoints...');
  
  try {
    // Test sync status
    const syncResponse = await fetch('http://localhost:3000/api/timewatch/scheduler');
    if (syncResponse.ok) {
      const syncData = await syncResponse.json();
      console.log('✅ Scheduler API working');
      console.log(`📊 Sync status: ${syncData.status?.isActive ? 'Active' : 'Inactive'}`);
      return true;
    } else {
      console.log('❌ Scheduler API failed');
      console.log(`Status: ${syncResponse.status} ${syncResponse.statusText}`);
      return false;
    }
  } catch (error) {
    console.log('❌ Our API error:', error.message);
    console.log('💡 Make sure the development server is running (npm run dev)');
    return false;
  }
}

// Run all tests
async function runTests() {
  console.log('🚀 Starting TimeWatch Integration Tests\n');
  
  const timewatchOk = await testTimeWatchAPI();
  const directusOk = await testDirectusConnection();
  const apiOk = await testOurAPI();
  
  console.log('\n✨ Tests completed!');
  console.log(`\n📊 Results:`);
  console.log(`- TimeWatch API: ${timewatchOk ? '✅ Working' : '❌ Failed'}`);
  console.log(`- Directus: ${directusOk ? '✅ Working' : '❌ Failed'}`);
  console.log(`- Our API: ${apiOk ? '✅ Working' : '❌ Failed'}`);
  
  if (timewatchOk && directusOk) {
    console.log('\n🎉 TimeWatch integration is ready!');
    console.log('\n📋 Next steps:');
    console.log('1. Start the development server: npm run dev');
    console.log('2. Visit /attendance/timewatch to manage the sync');
    console.log('3. Create device user mappings in Directus');
    console.log('4. Start the sync scheduler to begin data collection');
  } else {
    console.log('\n⚠️  Some components need attention before the integration will work.');
  }
}

runTests().catch(console.error);
