const admin = require('./src/config/firebase-admin');
const axios = require('axios');

const BASE_URL = 'http://localhost:8001';

/**
 * Debug Firebase Token Integration Issues
 * This script helps identify exactly what's going wrong
 */
async function debugFirebaseIntegration() {
  console.log('🔍 DEBUGGING FIREBASE TOKEN INTEGRATION ISSUES...\n');

  try {
    // Step 1: Verify Firebase Admin SDK is working
    console.log('1️⃣ Testing Firebase Admin SDK...');
    await testFirebaseAdminSDK();

    // Step 2: Create a test Firebase token and try to validate it
    console.log('2️⃣ Testing Token Creation and Validation...');
    await testTokenCreationAndValidation();

    // Step 3: Test actual chat endpoints with different token types
    console.log('3️⃣ Testing Chat Endpoints...');
    await testChatEndpoints();

    // Step 4: Check backend response format
    console.log('4️⃣ Testing Backend Response Format...');
    await testBackendResponseFormat();

  } catch (error) {
    console.error('❌ Debug test failed:', error.message);
  }
}

async function testFirebaseAdminSDK() {
  try {
    // Test Firebase Admin SDK initialization
    console.log('   📋 Firebase Admin SDK status...');
    const app = admin.app();
    console.log('   ✅ Firebase Admin SDK initialized');
    console.log('   📋 Project ID:', app.options.projectId);

    // Test creating a custom token
    console.log('   📋 Testing custom token creation...');
    const customToken = await admin.auth().createCustomToken('debug-user-123', {
      email: 'debug@test.com',
      name: 'Debug User'
    });
    console.log('   ✅ Custom token created successfully');
    console.log('   📏 Token length:', customToken.length);

    // Test verifying a malformed token (this should fail)
    console.log('   📋 Testing token verification (should fail with invalid token)...');
    try {
      await admin.auth().verifyIdToken('invalid.token.here');
      console.log('   ❌ UNEXPECTED: Invalid token was accepted');
    } catch (error) {
      console.log('   ✅ EXPECTED: Invalid token properly rejected');
      console.log('   📋 Error code:', error.code);
    }

  } catch (error) {
    console.log('   ❌ Firebase Admin SDK error:', error.message);
  }
  console.log('');
}

async function testTokenCreationAndValidation() {
  try {
    // Create a test custom token
    const testUid = 'debug-user-' + Date.now();
    const customToken = await admin.auth().createCustomToken(testUid, {
      email: 'debug@example.com',
      name: 'Debug User',
      email_verified: true
    });

    console.log('   📋 Created custom token for UID:', testUid);
    console.log('   📏 Custom token length:', customToken.length);
    
    // Note: Custom tokens need to be exchanged for ID tokens
    // In a real app, the frontend would do this exchange
    console.log('   ⚠️  Note: Custom tokens must be exchanged for ID tokens by frontend');
    console.log('   💡 Frontend should call: firebase.auth().signInWithCustomToken(customToken)');

  } catch (error) {
    console.log('   ❌ Token creation error:', error.message);
  }
  console.log('');
}

async function testChatEndpoints() {
  const testTokens = [
    {
      name: 'No token',
      token: null,
      expectedStatus: 401
    },
    {
      name: 'Invalid token',
      token: 'invalid.jwt.token',
      expectedStatus: 401
    },
    {
      name: 'Malformed Bearer',
      token: 'Bearer',
      expectedStatus: 401
    },
    {
      name: 'Empty Bearer',
      token: 'Bearer ',
      expectedStatus: 401
    }
  ];

  for (const testCase of testTokens) {
    console.log(`   📋 Testing: ${testCase.name}`);
    try {
      const headers = {
        'Content-Type': 'application/json'
      };
      
      if (testCase.token) {
        if (testCase.token.startsWith('Bearer')) {
          headers['Authorization'] = testCase.token;
        } else {
          headers['Authorization'] = `Bearer ${testCase.token}`;
        }
      }

      const response = await axios.post(`${BASE_URL}/api/chat/session`, {
        sessionId: `debug_${Date.now()}`,
        userInfo: { name: 'Debug User' }
      }, { headers });

      console.log(`   ❌ UNEXPECTED: Got status ${response.status}, expected ${testCase.expectedStatus}`);
      
    } catch (error) {
      if (error.response && error.response.status === testCase.expectedStatus) {
        console.log(`   ✅ EXPECTED: Status ${error.response.status}`);
        if (error.response.data) {
          console.log(`   📋 Response:`, JSON.stringify(error.response.data, null, 2));
        }
      } else {
        console.log(`   ⚠️  Got status ${error.response?.status}, expected ${testCase.expectedStatus}`);
        if (error.response?.data) {
          console.log(`   📋 Response:`, JSON.stringify(error.response.data, null, 2));
        }
      }
    }
    console.log('');
  }
}

async function testBackendResponseFormat() {
  console.log('   📋 Testing backend error response format...');
  try {
    const response = await axios.post(`${BASE_URL}/api/chat/session`, {
      sessionId: 'format_test'
    });
    console.log('   ❌ UNEXPECTED: Request without auth succeeded');
  } catch (error) {
    if (error.response) {
      console.log('   📊 Response Status:', error.response.status);
      console.log('   📊 Response Headers:', error.response.headers);
      console.log('   📊 Response Data:', JSON.stringify(error.response.data, null, 2));
      
      // Check if response matches expected format
      const data = error.response.data;
      if (data.success === false && data.error && data.error.code && data.error.message) {
        console.log('   ✅ Response format matches expected Firebase error format');
      } else {
        console.log('   ⚠️  Response format may not match frontend expectations');
      }
    } else {
      console.log('   ❌ No response received:', error.message);
    }
  }
  console.log('');
}

// Test specific Firebase scenarios that frontend might encounter
async function testFrontendScenarios() {
  console.log('5️⃣ Testing Frontend Scenarios...\n');

  // Scenario 1: Frontend sends Firebase ID token (simulated)
  console.log('   📱 Scenario 1: Frontend with Firebase ID Token');
  console.log('   💡 Frontend should call: user.getIdToken() and send as Bearer token');
  console.log('   💡 ID tokens are much longer than custom tokens');
  console.log('');

  // Scenario 2: Token refresh scenario
  console.log('   📱 Scenario 2: Token Refresh');
  console.log('   💡 When frontend gets 401, it should call: user.getIdToken(true)');
  console.log('   💡 This forces a fresh token from Firebase');
  console.log('');

  // Scenario 3: Check what headers frontend is actually sending
  console.log('   📱 Scenario 3: Header Format Check');
  console.log('   ✅ Correct: Authorization: Bearer eyJhbGciOiJSUzI1NiIs...');
  console.log('   ❌ Wrong: Authorization: eyJhbGciOiJSUzI1NiIs...');
  console.log('   ❌ Wrong: Bearer: eyJhbGciOiJSUzI1NiIs...');
  console.log('');
}

function printTroubleshootingSteps() {
  console.log('🛠️  TROUBLESHOOTING STEPS FOR FRONTEND TEAM:\n');
  
  console.log('1. 🔍 Check Firebase User Status:');
  console.log('   const user = firebase.auth().currentUser;');
  console.log('   console.log("User logged in:", !!user);');
  console.log('   console.log("User email:", user?.email);');
  console.log('');

  console.log('2. 🔑 Verify Token Generation:');
  console.log('   const idToken = await user.getIdToken();');
  console.log('   console.log("Token length:", idToken?.length);');
  console.log('   console.log("Token starts with:", idToken?.substring(0, 20));');
  console.log('');

  console.log('3. 📨 Check Request Headers:');
  console.log('   console.log("Authorization header:", headers.Authorization);');
  console.log('   // Should be: "Bearer eyJhbGciOiJSUzI1NiIs..."');
  console.log('');

  console.log('4. 🔄 Test Token Refresh:');
  console.log('   const freshToken = await user.getIdToken(true); // Force refresh');
  console.log('   // Use freshToken in next request');
  console.log('');

  console.log('5. 📋 Check Network Request:');
  console.log('   // In browser dev tools, check Network tab');
  console.log('   // Verify Authorization header is present and correct');
  console.log('');

  console.log('6. 🚨 Common Issues:');
  console.log('   ❌ Using custom token instead of ID token');
  console.log('   ❌ Missing "Bearer " prefix');
  console.log('   ❌ User not logged in to Firebase');
  console.log('   ❌ Token expired (auto-refresh with getIdToken(true))');
  console.log('   ❌ Network request not including Authorization header');
  console.log('');
}

// Run all debug tests
async function runAllDebugTests() {
  await debugFirebaseIntegration();
  await testFrontendScenarios();
  printTroubleshootingSteps();
  
  console.log('🎯 NEXT STEPS:');
  console.log('1. Frontend team should verify Firebase user is logged in');
  console.log('2. Frontend team should check token generation and format');
  console.log('3. Frontend team should verify Authorization header format');
  console.log('4. Test with a real Firebase ID token (not custom token)');
  console.log('5. Monitor backend logs for Firebase validation messages');
}

runAllDebugTests();
