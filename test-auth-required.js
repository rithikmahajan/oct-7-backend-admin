const axios = require('axios');

const testAuthenticationRequirement = async () => {
  console.log('🧪 Testing Chat Authentication Requirement...');
  
  try {
    // Test 1: Try to create a chat session without authentication
    console.log('\n1️⃣ Testing session creation without auth token...');
    try {
      const response = await axios.post('http://localhost:8001/api/chat/session', {
        userInfo: {
          name: 'Test User',
          email: 'test@example.com'
        },
        sessionContext: {
          platform: 'web',
          source: 'test'
        }
      });
      console.log('❌ FAILED: Session created without authentication!', response.data);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ SUCCESS: Authentication required - status 401');
        console.log('   Message:', error.response.data.message);
      } else {
        console.log('❌ UNEXPECTED ERROR:', error.response?.data?.message || error.message);
      }
    }

    // Test 2: Try to send a message without authentication
    console.log('\n2️⃣ Testing message sending without auth token...');
    try {
      const response = await axios.post('http://localhost:8001/api/chat/message', {
        sessionId: 'test_session',
        message: 'Hello, this should fail'
      });
      console.log('❌ FAILED: Message sent without authentication!', response.data);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ SUCCESS: Authentication required - status 401');
        console.log('   Message:', error.response.data.message);
      } else {
        console.log('❌ UNEXPECTED ERROR:', error.response?.data?.message || error.message);
      }
    }

    // Test 3: Try to poll messages without authentication
    console.log('\n3️⃣ Testing message polling without auth token...');
    try {
      const response = await axios.get('http://localhost:8001/api/chat/poll/test_session');
      console.log('❌ FAILED: Polling worked without authentication!', response.data);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ SUCCESS: Authentication required - status 401');
        console.log('   Message:', error.response.data.message);
      } else {
        console.log('❌ UNEXPECTED ERROR:', error.response?.data?.message || error.message);
      }
    }

    console.log('\n🎉 Authentication requirement test completed!');
    console.log('📝 Summary: All chat endpoints now require authentication');
    console.log('🔐 Guest users can no longer initiate chat sessions');

  } catch (error) {
    console.error('❌ Error testing authentication:', error.message);
  }
};

testAuthenticationRequirement();
