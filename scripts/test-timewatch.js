// Test script for TimeWatch integration
// Run with: node scripts/test-timewatch.js

const fetch = require('node-fetch');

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
    } else {
      console.log('❌ TimeWatch API connection failed');
      console.log(`Status: ${response.status} ${response.statusText}`);
    }
  } catch (error) {
    console.log('❌ TimeWatch API error:', error.message);
  }
}

// Test Directus connection
async function testDirectusConnection() {
  console.log('\n🔍 Testing Directus connection...');
  
  try {
    // First test basic connection
    const basicResponse = await fetch('http://183.82.117.36:8055/server/ping');
    if (basicResponse.ok) {
      console.log('✅ Directus server is reachable');
    } else {
      console.log('❌ Directus server is not reachable');
      return;
    }

    // Test with different URL formats
    const urls = [
      'http://183.82.117.36:8055/items/Checkin_CheckOut_Log?limit=1',
      'http://183.82.117.36:8055/items/Checkin_CheckOut_Log',
      'http://183.82.117.36:8055/collections'
    ];

    for (const url of urls) {
      console.log(`🔍 Trying: ${url}`);
      const response = await fetch(url, {
        headers: {
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjcyYzc4YTIxLWM0Y2YtNDdkMS04MDcwLTU5NGNhNGY1NjRmMSIsInJvbGUiOiJlMWI5ZDE3NC1hZGI0LTQ0NzMtYTc5NS02ZGEzMzAzYTYzNDQiLCJhcHBfYWNjZXNzIjp0cnVlLCJhZG1pbl9hY2Nlc3MiOnRydWUsImlhdCI6MTc1ODcxMTkyOCwiZXhwIjoxNzU4NzEyODI4LCJpc3MiOiJkaXJlY3R1cyJ9.dXp82U-c2BI75nBmEd3_EGFCEVj0fxdRa2TkX9M79xU',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Directus connection successful');
        console.log(`📊 URL working: ${url}`);
        console.log(`📈 Response type: ${typeof data}`);
        if (data.data) {
          console.log(`📈 Records count: ${data.data.length}`);
        }
        return;
      } else {
        console.log(`❌ Failed: ${response.status} ${response.statusText}`);
        if (response.status === 401) {
          console.log('💡 Token might be expired or invalid');
        }
      }
    }
  } catch (error) {
    console.log('❌ Directus error:', error.message);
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
    } else {
      console.log('❌ Scheduler API failed');
    }
  } catch (error) {
    console.log('❌ Our API error:', error.message);
    console.log('💡 Make sure the development server is running (npm run dev)');
  }
}

// Run all tests
async function runTests() {
  console.log('🚀 Starting TimeWatch Integration Tests\n');
  
  await testTimeWatchAPI();
  await testDirectusConnection();
  await testOurAPI();
  
  console.log('\n✨ Tests completed!');
  console.log('\n📋 Next steps:');
  console.log('1. Make sure your Directus collections are created');
  console.log('2. Start the development server: npm run dev');
  console.log('3. Visit /attendance/timewatch to manage the sync');
  console.log('4. Start the sync scheduler to begin data collection');
}

runTests().catch(console.error);
