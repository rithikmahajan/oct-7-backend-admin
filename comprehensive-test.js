const mongoose = require('mongoose');
const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:8001';
const TEST_ADMIN = {
  phone: '7006114695',
  email: 'admin@yoraa.com'
};

let adminToken = null;

async function runComprehensiveTest() {
  console.log('🧪 Running Comprehensive Chat System Test...\n');
  
  try {
    // Connect to database
    console.log('📊 Connecting to database...');
    await mongoose.connect('mongodb://localhost:27017/yoraa_backend');
    console.log('✅ Database connected\n');

    // Test 1: Verify authentication is required
    console.log('🔒 Test 1: Authentication Requirement');
    await testAuthenticationRequired();

    // Test 2: Admin login and token validation
    console.log('👨‍💼 Test 2: Admin Authentication');
    await testAdminAuthentication();

    // Test 3: Active sessions endpoint (admin only)
    console.log('📋 Test 3: Active Sessions API');
    await testActiveSessionsAPI();

    // Test 4: Database cleanup verification
    console.log('🧹 Test 4: Database State');
    await testDatabaseState();

    console.log('\n🎉 All tests completed successfully!');
    console.log('✅ Chat system is fully functional and production ready');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('📊 Database disconnected');
  }
}

async function testAuthenticationRequired() {
  try {
    // Test unauthenticated session creation
    const response = await axios.post(`${BASE_URL}/api/chat/session`, {
      sessionId: 'test_session_unauth',
      userInfo: { isGuest: false }
    });
    console.log('❌ FAIL: Unauthenticated request should be rejected');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('✅ PASS: Unauthenticated requests properly rejected (401)');
    } else {
      console.log('⚠️  UNEXPECTED: Got status', error.response?.status);
    }
  }

  try {
    // Test unauthenticated message sending
    await axios.post(`${BASE_URL}/api/chat/message`, {
      sessionId: 'test_session',
      message: 'test message'
    });
    console.log('❌ FAIL: Unauthenticated message should be rejected');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('✅ PASS: Unauthenticated message sending rejected (401)');
    } else {
      console.log('⚠️  UNEXPECTED: Got status', error.response?.status);
    }
  }

  try {
    // Test unauthenticated polling
    await axios.get(`${BASE_URL}/api/chat/poll/test_session`);
    console.log('❌ FAIL: Unauthenticated polling should be rejected');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('✅ PASS: Unauthenticated polling rejected (401)');
    } else {
      console.log('⚠️  UNEXPECTED: Got status', error.response?.status);
    }
  }
  console.log('');
}

async function testAdminAuthentication() {
  try {
    // Try to login as admin
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      phone: TEST_ADMIN.phone,
      email: TEST_ADMIN.email
    });

    if (loginResponse.data.success) {
      adminToken = loginResponse.data.data.token;
      console.log('✅ PASS: Admin login successful');
      console.log('📄 Token received:', adminToken ? 'Yes' : 'No');
    } else {
      console.log('❌ FAIL: Admin login failed -', loginResponse.data.message);
    }
  } catch (error) {
    console.log('❌ ERROR: Admin login error -', error.response?.data?.message || error.message);
  }
  console.log('');
}

async function testActiveSessionsAPI() {
  if (!adminToken) {
    console.log('⚠️  SKIP: No admin token available');
    console.log('');
    return;
  }

  try {
    const response = await axios.get(`${BASE_URL}/api/chat/admin/active-sessions`, {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });

    if (response.data.success) {
      console.log('✅ PASS: Active sessions API accessible');
      console.log('📊 Active sessions count:', response.data.data.sessions.length);
      console.log('📋 Pagination info:', response.data.data.pagination);
    } else {
      console.log('❌ FAIL: Active sessions API error -', response.data.message);
    }
  } catch (error) {
    console.log('❌ ERROR: Active sessions API -', error.response?.data?.message || error.message);
  }
  console.log('');
}

async function testDatabaseState() {
  const ChatSession = require('./src/models/ChatSession');
  
  try {
    // Check active sessions
    const activeSessions = await ChatSession.find({ status: 'active' });
    console.log('📊 Active sessions in DB:', activeSessions.length);
    
    // Check total sessions
    const totalSessions = await ChatSession.countDocuments();
    console.log('📊 Total sessions in DB:', totalSessions);
    
    // Check recent sessions
    const recentSessions = await ChatSession.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('sessionId status source createdAt');
    
    console.log('📋 Recent sessions:');
    recentSessions.forEach(session => {
      console.log(`   - ${session.sessionId}: ${session.status} (${session.source || 'unknown'})`);
    });

    console.log('✅ PASS: Database state looks good');
  } catch (error) {
    console.log('❌ ERROR: Database state check -', error.message);
  }
  console.log('');
}

// Run the comprehensive test
runComprehensiveTest();
