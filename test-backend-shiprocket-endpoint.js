// Test Backend Shiprocket Authentication Endpoint
const fetch = require('node-fetch');

async function testBackendShiprocketAuth() {
  console.log('🧪 Testing Backend Shiprocket Authentication Endpoint...');
  console.log('=' .repeat(60));
  
  const API_BASE = 'http://localhost:8001'; // Your backend server
  
  try {
    // First, let's check if your backend server is running
    console.log('\n🔍 Step 1: Checking if backend server is running...');
    try {
      const healthResponse = await fetch(`${API_BASE}/api/health`, {
        method: 'GET',
      });
      console.log('🌐 Backend Status:', healthResponse.status);
    } catch (error) {
      console.log('⚠️  Backend may not be running on port 8001');
      console.log('💡 Please start your backend server first');
      return;
    }
    
    // Test the Shiprocket authentication endpoint
    console.log('\n🔐 Step 2: Testing Shiprocket auth endpoint...');
    
    // Assuming you need an admin token to access this endpoint
    const adminToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdXRoUHJvdmlkZXIiOiJlbWFpbCIsImxhc3RMb2dpbkF0IjpudWxsLCJwcmVmZXJyZWRDb3VudHJ5IjoiSU4iLCJwcmVmZXJyZWRDdXJyZW5jeSI6IklOUiIsImxvY2F0aW9uVXBkYXRlZEF0IjpudWxsLCJfaWQiOiI2OGNkNzFmM2YzMWViNWQ3MmE2YzhlMjUiLCJuYW1lIjoiQWRtaW4gVXNlciIsInBoTm8iOiI3MDA2MTE0Njk1IiwiaXNWZXJpZmllZCI6dHJ1ZSwiaXNBZG1pbiI6dHJ1ZSwiZW1haWwiOiJyaXRoaWttYWhhajcyQGdtYWlsLmNvbSIsImNyZWF0ZWRBdCI6IjIwMjQtMTAtMDhUMDY6NDY6MjcuNDM5WiIsInVwZGF0ZWRBdCI6IjIwMjQtMTAtMDhUMDY6NDY6MjcuNDM5WiIsIl9fdiI6MCwiaWF0IjoxNzI5MDAzODc5LCJleHAiOjE3MzE1OTU4Nzl9.Yh-4XZfuSdIUMJFOlEyO_wd5oqWnj7mxZe9qAXCc2jI";
    
    const authResponse = await fetch(`${API_BASE}/api/orders/shiprocket/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      }
    });
    
    const authData = await authResponse.json();
    console.log('🌐 Backend Auth Status:', authResponse.status);
    console.log('📋 Response:', JSON.stringify(authData, null, 2));
    
    if (authResponse.ok && authData.success) {
      console.log('✅ Backend Shiprocket Authentication: WORKING');
      console.log('🎫 Token received from backend');
      
      // Test tracking endpoint if available
      console.log('\n📦 Step 3: Testing tracking endpoint...');
      const trackingResponse = await fetch(`${API_BASE}/api/orders/shiprocket/track/123456789`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      
      console.log('📦 Tracking Status:', trackingResponse.status);
      if (trackingResponse.ok) {
        const trackingData = await trackingResponse.json();
        console.log('📋 Tracking Response:', JSON.stringify(trackingData, null, 2));
      }
      
    } else {
      console.log('❌ Backend Shiprocket Authentication: FAILED');
      console.log('Error:', authData.message || 'Unknown error');
    }
    
  } catch (error) {
    console.error('\n🚨 Backend Test Error:', error.message);
    console.log('💡 Make sure your backend server is running on port 8001');
  }
  
  console.log('\n' + '=' .repeat(60));
  console.log('🏁 Backend Test Complete!');
}

// Run the test
if (require.main === module) {
  testBackendShiprocketAuth().catch(console.error);
}

module.exports = { testBackendShiprocketAuth };
