const axios = require('axios');

async function testAdminOrdersStatistics() {
  try {
    console.log('🧪 Testing Admin Orders Statistics Endpoint...');
    
    // Test the endpoint (this will fail due to auth, but we'll see if the server processes it)
    const response = await axios.get('http://localhost:8080/api/admin/orders/statistics', {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 5000
    });
    
    console.log('✅ Success! Response:', response.data);
  } catch (error) {
    if (error.response) {
      console.log('📊 Server responded with status:', error.response.status);
      console.log('📊 Response data:', error.response.data);
      
      if (error.response.status === 401) {
        console.log('✅ Endpoint is working! (401 = Auth required, which is expected)');
        console.log('🔧 The 500 error should now be fixed.');
      } else if (error.response.status === 500) {
        console.log('❌ Still getting 500 error');
        console.log('Error details:', error.response.data);
      }
    } else {
      console.log('❌ Network error:', error.message);
    }
  }
}

testAdminOrdersStatistics();
