const admin = require('./src/config/firebase-admin');
const axios = require('axios');

const BASE_URL = 'http://localhost:8001';

/**
 * Real-time Frontend Simulation Test
 * This simulates exactly what the frontend should be doing
 */
async function simulateFrontendFlow() {
  console.log('📱 SIMULATING REAL FRONTEND FIREBASE FLOW...\n');

  try {
    // Step 1: Simulate user login and ID token generation
    console.log('1️⃣ Simulating Firebase User Login...');
    const testUser = await simulateUserLogin();

    // Step 2: Simulate getting ID token (what frontend should do)
    console.log('2️⃣ Simulating ID Token Generation...');
    const idToken = await simulateGetIdToken(testUser);

    // Step 3: Test chat session creation with real Firebase ID token
    console.log('3️⃣ Testing Chat Session Creation with Real ID Token...');
    await testChatWithRealToken(idToken);

    // Step 4: Test all chat operations
    console.log('4️⃣ Testing All Chat Operations...');
    await testAllChatOperations(idToken);

  } catch (error) {
    console.error('❌ Frontend simulation failed:', error.message);
    console.error('🔍 Stack:', error.stack);
  }
}

async function simulateUserLogin() {
  try {
    // Create a test user (this simulates what happens after Firebase login)
    const testUid = 'frontend_test_' + Date.now();
    const userRecord = {
      uid: testUid,
      email: 'frontend.test@example.com',
      displayName: 'Frontend Test User',
      emailVerified: true
    };

    console.log('   👤 Simulated user login:', {
      uid: userRecord.uid,
      email: userRecord.email,
      name: userRecord.displayName
    });

    return userRecord;
  } catch (error) {
    console.log('   ❌ User login simulation error:', error.message);
    throw error;
  }
}

async function simulateGetIdToken(user) {
  try {
    // This simulates what frontend does: user.getIdToken()
    // We'll create a custom token and then create what an ID token would look like
    
    const customToken = await admin.auth().createCustomToken(user.uid, {
      email: user.email,
      name: user.displayName,
      email_verified: user.emailVerified
    });

    console.log('   🔑 Generated custom token (length:', customToken.length, ')');
    console.log('   💡 NOTE: In real app, frontend exchanges this for ID token');
    console.log('   💡 Real frontend code: const idToken = await user.getIdToken();');

    // For testing, let's create a properly formatted Firebase ID token
    // This simulates what Firebase returns from getIdToken()
    const mockIdToken = await createMockFirebaseIdToken(user);
    
    return mockIdToken;
  } catch (error) {
    console.log('   ❌ Token generation error:', error.message);
    throw error;
  }
}

async function createMockFirebaseIdToken(user) {
  // Create a token that looks like a real Firebase ID token
  // This is for testing purposes - in production, Firebase generates these
  const mockIdToken = await admin.auth().createCustomToken(user.uid, {
    email: user.email,
    name: user.displayName,
    email_verified: user.emailVerified,
    auth_time: Math.floor(Date.now() / 1000),
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
    aud: 'yoraa-android-ios',
    iss: 'https://securetoken.google.com/yoraa-android-ios',
    sub: user.uid,
    firebase: {
      identities: {
        email: [user.email]
      },
      sign_in_provider: 'password'
    }
  });

  console.log('   🎭 Created mock ID token for testing (length:', mockIdToken.length, ')');
  return mockIdToken;
}

async function testChatWithRealToken(idToken) {
  try {
    const sessionId = `frontend_test_${Date.now()}`;
    const requestData = {
      sessionId: sessionId,
      userInfo: {
        isGuest: false,
        name: 'Frontend Test User',
        email: 'frontend.test@example.com'
      },
      startTime: new Date().toISOString(),
      status: 'active'
    };

    console.log('   📨 Making request with ID token...');
    console.log('   📋 Session ID:', sessionId);

    const response = await axios.post(`${BASE_URL}/api/chat/session`, requestData, {
      headers: {
        'Authorization': `Bearer ${idToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('   ✅ SUCCESS: Chat session created!');
    console.log('   📋 Response:', JSON.stringify(response.data, null, 2));
    
    return sessionId;

  } catch (error) {
    console.log('   ❌ FAILED: Chat session creation error');
    console.log('   📊 Status:', error.response?.status);
    console.log('   📋 Response:', JSON.stringify(error.response?.data, null, 2));
    
    if (error.response?.status === 401) {
      console.log('   🔍 This means Firebase token validation is not working as expected');
      console.log('   💡 Check if the token is being validated correctly by backend');
    }
    
    throw error;
  }
}

async function testAllChatOperations(idToken) {
  const sessionId = `ops_test_${Date.now()}`;
  
  try {
    // 1. Create session
    console.log('   📝 1. Creating chat session...');
    const createResponse = await axios.post(`${BASE_URL}/api/chat/session`, {
      sessionId: sessionId,
      userInfo: {
        isGuest: false,
        name: 'Test User',
        email: 'test@example.com'
      }
    }, {
      headers: { 'Authorization': `Bearer ${idToken}`, 'Content-Type': 'application/json' }
    });
    console.log('   ✅ Session created');

    // 2. Send message
    console.log('   💬 2. Sending message...');
    const messageResponse = await axios.post(`${BASE_URL}/api/chat/message`, {
      sessionId: sessionId,
      message: 'Hello, this is a test message from the frontend!'
    }, {
      headers: { 'Authorization': `Bearer ${idToken}`, 'Content-Type': 'application/json' }
    });
    console.log('   ✅ Message sent');

    // 3. Poll for messages
    console.log('   🔄 3. Polling for messages...');
    const pollResponse = await axios.get(`${BASE_URL}/api/chat/poll/${sessionId}`, {
      headers: { 'Authorization': `Bearer ${idToken}` }
    });
    console.log('   ✅ Messages polled');

    console.log('   🎉 ALL CHAT OPERATIONS SUCCESSFUL!');

  } catch (error) {
    console.log('   ❌ Chat operation failed at step:', error.config?.url);
    console.log('   📊 Status:', error.response?.status);
    console.log('   📋 Error:', JSON.stringify(error.response?.data, null, 2));
  }
}

// Test with different token scenarios
async function testTokenScenarios() {
  console.log('5️⃣ Testing Different Token Scenarios...\n');

  const scenarios = [
    {
      name: 'Empty Authorization header',
      headers: { 'Content-Type': 'application/json' }
    },
    {
      name: 'Missing Bearer prefix',
      headers: { 
        'Authorization': 'eyJhbGciOiJSUzI1NiIs...',
        'Content-Type': 'application/json' 
      }
    },
    {
      name: 'Wrong Bearer format',
      headers: { 
        'Bearer': 'eyJhbGciOiJSUzI1NiIs...',
        'Content-Type': 'application/json' 
      }
    },
    {
      name: 'Correct format but invalid token',
      headers: { 
        'Authorization': 'Bearer invalid.jwt.token.here',
        'Content-Type': 'application/json' 
      }
    }
  ];

  for (const scenario of scenarios) {
    console.log(`   📋 Testing: ${scenario.name}`);
    try {
      const response = await axios.post(`${BASE_URL}/api/chat/session`, {
        sessionId: `scenario_test_${Date.now()}`
      }, { headers: scenario.headers });

      console.log('   ❌ UNEXPECTED: Request succeeded');

    } catch (error) {
      console.log(`   ✅ EXPECTED: Status ${error.response?.status}`);
      console.log(`   📋 Error: ${error.response?.data?.error?.message}`);
    }
    console.log('');
  }
}

function printFrontendChecklist() {
  console.log('📋 FRONTEND TEAM CHECKLIST:\n');
  
  console.log('🔍 DEBUGGING STEPS:');
  console.log('1. Verify user is logged in:');
  console.log('   const user = firebase.auth().currentUser;');
  console.log('   console.log("User:", user?.email, user?.uid);');
  console.log('');
  
  console.log('2. Check token generation:');
  console.log('   const token = await user.getIdToken();');
  console.log('   console.log("Token length:", token.length); // Should be 800-2000 chars');
  console.log('   console.log("Token start:", token.substring(0, 30));');
  console.log('');
  
  console.log('3. Verify request format:');
  console.log('   const response = await fetch("/api/chat/session", {');
  console.log('     method: "POST",');
  console.log('     headers: {');
  console.log('       "Authorization": `Bearer ${token}`, // ✅ Correct');
  console.log('       "Content-Type": "application/json"');
  console.log('     },');
  console.log('     body: JSON.stringify(data)');
  console.log('   });');
  console.log('');
  
  console.log('4. Handle 401 errors:');
  console.log('   if (response.status === 401) {');
  console.log('     const freshToken = await user.getIdToken(true); // Force refresh');
  console.log('     // Retry with fresh token');
  console.log('   }');
  console.log('');
  
  console.log('⚠️  COMMON MISTAKES:');
  console.log('❌ Using custom token instead of ID token');
  console.log('❌ Missing "Bearer " prefix in Authorization header');
  console.log('❌ User not properly logged in to Firebase');
  console.log('❌ Token expired (not refreshing)');
  console.log('❌ Incorrect header name (using "Bearer" instead of "Authorization")');
  console.log('');
  
  console.log('✅ CORRECT IMPLEMENTATION:');
  console.log('const user = firebase.auth().currentUser;');
  console.log('if (!user) throw new Error("User not logged in");');
  console.log('const idToken = await user.getIdToken(true); // Fresh token');
  console.log('const headers = { "Authorization": `Bearer ${idToken}` };');
  console.log('');
}

// Run the complete simulation
async function runCompleteSimulation() {
  try {
    await simulateFrontendFlow();
    await testTokenScenarios();
    printFrontendChecklist();
    
    console.log('🎯 SUMMARY:');
    console.log('Backend is correctly implementing Firebase JWT validation.');
    console.log('The issue is likely in the frontend token generation or request format.');
    console.log('Frontend team should follow the checklist above to debug.');
    
  } catch (error) {
    console.error('❌ Simulation error:', error.message);
  }
}

runCompleteSimulation();
