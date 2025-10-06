// Test script for Chat API endpoints
// Run with: node test-chat-api.js

const axios = require('axios');

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8001';

// Test data
const testUserInfo = {
  name: 'Test User',
  email: 'test@example.com',
  phone: '+1234567890'
};

const testSessionContext = {
  platform: 'web',
  source: 'admin_panel'
};

let sessionId = null;
let messageIds = [];

// Helper function to log test results
const logResult = (testName, success, data = null, error = null) => {
  console.log(`\n📋 Test: ${testName}`);
  console.log(`Status: ${success ? '✅ PASSED' : '❌ FAILED'}`);
  if (success && data) {
    console.log(`Data:`, JSON.stringify(data, null, 2));
  }
  if (error) {
    console.log(`Error:`, error.response?.data || error.message);
  }
  console.log('-'.repeat(50));
};

// Test 1: Create Chat Session
const testCreateSession = async () => {
  try {
    const response = await axios.post(`${API_BASE_URL}/api/chat/session`, {
      userInfo: testUserInfo,
      sessionContext: testSessionContext
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    sessionId = response.data.data.sessionId;
    logResult('Create Chat Session', true, response.data);
    return true;
  } catch (error) {
    logResult('Create Chat Session', false, null, error);
    return false;
  }
};

// Test 2: Send Message
const testSendMessage = async () => {
  if (!sessionId) {
    logResult('Send Message', false, null, new Error('No session ID available'));
    return false;
  }

  try {
    const response = await axios.post(`${API_BASE_URL}/api/chat/message`, {
      sessionId,
      message: 'Hello, I need help with my order!',
      messageType: 'text'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    messageIds.push(response.data.data.messageId);
    logResult('Send Message', true, response.data);
    return true;
  } catch (error) {
    logResult('Send Message', false, null, error);
    return false;
  }
};

// Test 3: Get Messages
const testGetMessages = async () => {
  if (!sessionId) {
    logResult('Get Messages', false, null, new Error('No session ID available'));
    return false;
  }

  try {
    const response = await axios.get(`${API_BASE_URL}/api/chat/messages/${sessionId}`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    logResult('Get Messages', true, response.data);
    return true;
  } catch (error) {
    logResult('Get Messages', false, null, error);
    return false;
  }
};

// Test 4: Poll for Messages
const testPollMessages = async () => {
  if (!sessionId) {
    logResult('Poll Messages', false, null, new Error('No session ID available'));
    return false;
  }

  try {
    const response = await axios.get(`${API_BASE_URL}/api/chat/poll/${sessionId}`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    logResult('Poll Messages', true, response.data);
    return true;
  } catch (error) {
    logResult('Poll Messages', false, null, error);
    return false;
  }
};

// Test 5: Submit Rating
const testSubmitRating = async () => {
  if (!sessionId) {
    logResult('Submit Rating', false, null, new Error('No session ID available'));
    return false;
  }

  try {
    const response = await axios.post(`${API_BASE_URL}/api/chat/rating`, {
      sessionId,
      rating: 5,
      feedback: 'Excellent service!',
      categories: {
        responsiveness: 5,
        helpfulness: 5,
        friendliness: 5,
        knowledgeability: 4,
        problemResolution: 5
      }
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    logResult('Submit Rating', true, response.data);
    return true;
  } catch (error) {
    logResult('Submit Rating', false, null, error);
    return false;
  }
};

// Test 6: End Session
const testEndSession = async () => {
  if (!sessionId) {
    logResult('End Session', false, null, new Error('No session ID available'));
    return false;
  }

  try {
    const response = await axios.post(`${API_BASE_URL}/api/chat/session/end`, {
      sessionId,
      rating: 4,
      feedback: 'Good service, quick response'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    logResult('End Session', true, response.data);
    return true;
  } catch (error) {
    logResult('End Session', false, null, error);
    return false;
  }
};

// Test 7: Get Chat Configuration
const testGetConfig = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/chat/config`);
    logResult('Get Chat Config', true, response.data);
    return true;
  } catch (error) {
    logResult('Get Chat Config', false, null, error);
    return false;
  }
};

// Test 8: Health Check
const testHealthCheck = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/chat/health`);
    logResult('Health Check', true, response.data);
    return true;
  } catch (error) {
    logResult('Health Check', false, null, error);
    return false;
  }
};

// Main test runner
const runTests = async () => {
  console.log('🚀 Starting Chat API Tests...');
  console.log('='.repeat(50));

  const tests = [
    { name: 'Health Check', fn: testHealthCheck },
    { name: 'Get Config', fn: testGetConfig },
    { name: 'Create Session', fn: testCreateSession },
    { name: 'Send Message', fn: testSendMessage },
    { name: 'Get Messages', fn: testGetMessages },
    { name: 'Poll Messages', fn: testPollMessages },
    { name: 'Submit Rating', fn: testSubmitRating },
    { name: 'End Session', fn: testEndSession },
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      console.log(`\n🧪 Running: ${test.name}`);
      const result = await test.fn();
      if (result) {
        passed++;
      } else {
        failed++;
      }
    } catch (error) {
      console.error(`❌ Test ${test.name} crashed:`, error.message);
      failed++;
    }

    // Add delay between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n' + '='.repeat(50));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(50));
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  
  if (sessionId) {
    console.log(`\n🔑 Session ID: ${sessionId}`);
  }
};

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(error => {
    console.error('💥 Test runner crashed:', error);
    process.exit(1);
  });
}

module.exports = {
  runTests,
  testCreateSession,
  testSendMessage,
  testGetMessages,
  testPollMessages,
  testSubmitRating,
  testEndSession,
  testGetConfig,
  testHealthCheck
};
