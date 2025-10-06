const axios = require('axios');

const testActiveChatsAPI = async () => {
  try {
    console.log('🧪 Testing Active Chats API...');
    
    // First, try to login as admin to get a token
    const loginResponse = await axios.post('http://localhost:8001/api/auth/login', {
      phone: '7006114695',
      email: '', // Will be set from the existing admin user
    });
    
    if (loginResponse.data.success) {
      const token = loginResponse.data.data.token;
      console.log('✅ Admin login successful');
      
      // Now test the active sessions endpoint
      const activeSessionsResponse = await axios.get('http://localhost:8001/api/chat/admin/active-sessions', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('📊 Active Sessions Response:');
      console.log(JSON.stringify(activeSessionsResponse.data, null, 2));
      
    } else {
      console.log('❌ Admin login failed:', loginResponse.data.message);
    }
    
  } catch (error) {
    console.error('❌ Error testing API:', error.response?.data || error.message);
  }
};

testActiveChatsAPI();
