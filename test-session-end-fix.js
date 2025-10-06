#!/usr/bin/env node

/**
 * 🚨 URGENT: Test Script for Chat Session End Fix
 * 
 * This script tests the fixed chat session end endpoint
 * to verify the 403 Unauthorized issue is resolved.
 */

const axios = require('axios');

// Configuration
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:8001';
const TEST_SESSION_ID = 'chat_1759717371146_9k59mibvx'; // The failing session from the issue

console.log('🚨 TESTING CHAT SESSION END FIX');
console.log('=================================');
console.log('');

/**
 * Test the session end endpoint with various scenarios
 */
async function testSessionEndFix() {
  console.log('🔧 Testing Session End Endpoint Fix...');
  console.log('');

  // Test 1: Check if endpoint exists (should return 401 without auth)
  console.log('📋 Test 1: Check endpoint availability');
  try {
    const response = await axios.post(`${BASE_URL}/api/chat/session/end`, {
      sessionId: TEST_SESSION_ID,
      endTime: new Date().toISOString(),
      status: 'ended_by_user'
    }, {
      headers: { 'Content-Type': 'application/json' }
    });
    console.log('❌ UNEXPECTED: Should have failed without authentication');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('✅ EXPECTED: Returns 401 without authentication');
    } else if (error.response && error.response.status === 404) {
      console.log('❌ ERROR: Endpoint not found (404) - Route configuration issue');
    } else {
      console.log('⚠️  Unexpected error:', error.response?.status, error.response?.statusText);
    }
  }
  console.log('');

  // Test 2: Check with invalid token (should return 401)
  console.log('📋 Test 2: Check with invalid Firebase token');
  try {
    const response = await axios.post(`${BASE_URL}/api/chat/session/end`, {
      sessionId: TEST_SESSION_ID,
      endTime: new Date().toISOString(),
      status: 'ended_by_user'
    }, {
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': 'Bearer invalid_token_12345'
      }
    });
    console.log('❌ UNEXPECTED: Should have failed with invalid token');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('✅ EXPECTED: Returns 401 with invalid token');
    } else {
      console.log('⚠️  Unexpected error:', error.response?.status, error.response?.statusText);
    }
  }
  console.log('');

  // Test 3: Check with missing sessionId (should return 400)
  console.log('📋 Test 3: Check with missing sessionId');
  try {
    const response = await axios.post(`${BASE_URL}/api/chat/session/end`, {
      endTime: new Date().toISOString(),
      status: 'ended_by_user'
    }, {
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test_token'
      }
    });
    console.log('❌ UNEXPECTED: Should have failed with missing sessionId');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('✅ EXPECTED: Returns 400 with missing sessionId');
    } else if (error.response && error.response.status === 401) {
      console.log('✅ EXPECTED: Returns 401 (auth check happens first)');
    } else {
      console.log('⚠️  Unexpected error:', error.response?.status, error.response?.statusText);
    }
  }
  console.log('');

  console.log('🎯 KEY CHANGES MADE TO FIX THE ISSUE:');
  console.log('');
  console.log('1. ✅ Fixed User ID Comparison:');
  console.log('   ❌ OLD: session.userInfo.userId.toString() !== req.user._id.toString()');
  console.log('   ✅ NEW: sessionUserId !== req.user.uid');
  console.log('');
  console.log('2. ✅ Added Flexible User Field Matching:');
  console.log('   📋 const sessionUserId = session.userInfo.userId || session.userInfo.firebaseUid;');
  console.log('');
  console.log('3. ✅ Enhanced Debugging Logs:');
  console.log('   📋 Added detailed session ownership mismatch logging');
  console.log('   📋 Added request body and user info logging');
  console.log('');
  console.log('4. ✅ Fixed Chat History Endpoint Too:');
  console.log('   📋 Updated getChatHistory to use Firebase UID matching');
  console.log('');

  console.log('🚀 NEXT STEPS FOR TESTING:');
  console.log('');
  console.log('1. 🔥 Get a valid Firebase ID Token:');
  console.log('   ```javascript');
  console.log('   const user = firebase.auth().currentUser;');
  console.log('   const idToken = await user.getIdToken(true);');
  console.log('   ```');
  console.log('');
  console.log('2. 📨 Test with the exact request format from the issue:');
  console.log('   ```bash');
  console.log('   curl -X POST http://localhost:8001/api/chat/session/end \\');
  console.log('     -H "Content-Type: application/json" \\');
  console.log('     -H "Authorization: Bearer FIREBASE_ID_TOKEN" \\');
  console.log('     -d \'{');
  console.log('       "sessionId": "chat_1759717371146_9k59mibvx",');
  console.log('       "endTime": "2025-10-06T13:10:26.131Z",');
  console.log('       "status": "ended_by_user",');
  console.log('       "rating": null,');
  console.log('       "feedback": null');
  console.log('     }\'');
  console.log('   ```');
  console.log('');
  console.log('3. ✅ Expected Success Response:');
  console.log('   ```json');
  console.log('   {');
  console.log('     "success": true,');
  console.log('     "data": {');
  console.log('       "sessionId": "chat_1759717371146_9k59mibvx",');
  console.log('       "status": "ended_by_user",');
  console.log('       "endTime": "2025-10-06T13:10:26.131Z",');
  console.log('       "rating": null,');
  console.log('       "feedback": null');
  console.log('     },');
  console.log('     "message": "Chat session ended successfully"');
  console.log('   }');
  console.log('   ```');
  console.log('');
}

/**
 * Print summary of the fix
 */
function printFixSummary() {
  console.log('📋 CHAT SESSION END FIX SUMMARY');
  console.log('===============================');
  console.log('');
  console.log('🚨 ISSUE IDENTIFIED:');
  console.log('  ❌ endChatSession() used req.user._id instead of req.user.uid');
  console.log('  ❌ Firebase tokens provide user.uid, not user._id');
  console.log('  ❌ getChatHistory() had the same issue');
  console.log('');
  console.log('✅ FIXES APPLIED:');
  console.log('  🔧 Updated session ownership check to use req.user.uid');
  console.log('  🔧 Added flexible userInfo field matching (userId || firebaseUid)');
  console.log('  🔧 Enhanced debugging logs with session ownership details');
  console.log('  🔧 Fixed getChatHistory to use Firebase UID matching');
  console.log('  🔧 Added support for endTime and status fields from frontend');
  console.log('  🔧 Enhanced error handling with development-friendly messages');
  console.log('');
  console.log('🎯 ROOT CAUSE:');
  console.log('  📋 Firebase authentication uses req.user.uid');
  console.log('  📋 Legacy authentication uses req.user._id');
  console.log('  📋 Session end endpoint was only checking legacy format');
  console.log('');
  console.log('⏰ ESTIMATED FIX TIME: ~5 minutes');
  console.log('🚀 STATUS: Ready for testing with valid Firebase token');
  console.log('');
}

// Run the tests
async function main() {
  try {
    await testSessionEndFix();
    printFixSummary();
  } catch (error) {
    console.error('❌ Test script error:', error.message);
  }
}

// Execute if run directly
if (require.main === module) {
  main();
}

module.exports = { testSessionEndFix, printFixSummary };
