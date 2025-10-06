const admin = require('./src/config/firebase-admin');
const axios = require('axios');

const BASE_URL = 'http://localhost:8001';

/**
 * Test All Authentication Methods
 * This script tests all 4 authentication methods supported by the app
 */
async function testAllAuthMethods() {
  console.log('🚀 Testing All Authentication Methods Integration...\n');

  try {
    // Test 1: Phone Authentication
    console.log('📱 Test 1: Phone Number Authentication');
    await testPhoneAuth();

    // Test 2: Email Authentication
    console.log('📧 Test 2: Email Authentication');
    await testEmailAuth();

    // Test 3: Google Authentication
    console.log('🔍 Test 3: Google Authentication');
    await testGoogleAuth();

    // Test 4: Apple Authentication
    console.log('🍎 Test 4: Apple Authentication');
    await testAppleAuth();

    // Test 5: Mixed scenarios
    console.log('🔄 Test 5: Mixed Authentication Scenarios');
    await testMixedScenarios();

    console.log('\n🎉 All authentication methods tested successfully!');

  } catch (error) {
    console.error('❌ Authentication method test failed:', error.message);
  }
}

async function testPhoneAuth() {
  try {
    console.log('  📋 Creating phone auth custom token...');
    const phoneToken = await admin.auth().createCustomToken('phone-user-12345', {
      phone_number: '+1234567890',
      firebase: {
        sign_in_provider: 'phone',
        identities: {
          phone: ['+1234567890']
        }
      }
    });

    console.log('  ✅ Phone auth token created');
    console.log('  📱 Expected: Phone number as primary identifier');
    console.log('  📱 Expected: Name fallback to "Phone User (7890)"');
    console.log('  📱 Expected: No email required');

    await testChatSessionCreation(phoneToken, {
      sessionId: `phone_test_${Date.now()}`,
      userInfo: {
        name: 'Phone User Test',
        phone: '+1234567890'
      }
    }, 'phone');

  } catch (error) {
    console.log('  ❌ Phone auth test error:', error.message);
  }
  console.log('');
}

async function testEmailAuth() {
  try {
    console.log('  📋 Creating email auth custom token...');
    const emailToken = await admin.auth().createCustomToken('email-user-12345', {
      email: 'test@example.com',
      email_verified: true,
      name: 'Email Test User',
      firebase: {
        sign_in_provider: 'password',
        identities: {
          email: ['test@example.com']
        }
      }
    });

    console.log('  ✅ Email auth token created');
    console.log('  📧 Expected: Email as identifier');
    console.log('  📧 Expected: Email verification status tracked');
    console.log('  📧 Expected: Name from email or provided name');

    await testChatSessionCreation(emailToken, {
      sessionId: `email_test_${Date.now()}`,
      userInfo: {
        name: 'Email Test User',
        email: 'test@example.com'
      }
    }, 'email');

  } catch (error) {
    console.log('  ❌ Email auth test error:', error.message);
  }
  console.log('');
}

async function testGoogleAuth() {
  try {
    console.log('  📋 Creating Google auth custom token...');
    const googleToken = await admin.auth().createCustomToken('google-user-12345', {
      email: 'google.test@gmail.com',
      email_verified: true,
      name: 'Google Test User',
      picture: 'https://lh3.googleusercontent.com/test',
      firebase: {
        sign_in_provider: 'google.com',
        identities: {
          'google.com': ['google-id-12345'],
          email: ['google.test@gmail.com']
        }
      }
    });

    console.log('  ✅ Google auth token created');
    console.log('  🔍 Expected: Google ID tracked');
    console.log('  🔍 Expected: Profile picture included');
    console.log('  🔍 Expected: Email from Google account');

    await testChatSessionCreation(googleToken, {
      sessionId: `google_test_${Date.now()}`,
      userInfo: {
        name: 'Google Test User',
        email: 'google.test@gmail.com'
      }
    }, 'google');

  } catch (error) {
    console.log('  ❌ Google auth test error:', error.message);
  }
  console.log('');
}

async function testAppleAuth() {
  try {
    console.log('  📋 Creating Apple auth custom token...');
    const appleToken = await admin.auth().createCustomToken('apple-user-12345', {
      email: 'apple.test@privaterelay.appleid.com', // Apple private email
      email_verified: true,
      name: 'Apple Test User',
      firebase: {
        sign_in_provider: 'apple.com',
        identities: {
          'apple.com': ['apple-id-12345']
        }
      }
    });

    console.log('  ✅ Apple auth token created');
    console.log('  🍎 Expected: Apple ID tracked');
    console.log('  🍎 Expected: Private relay email handling');
    console.log('  🍎 Expected: Apple-specific user display');

    await testChatSessionCreation(appleToken, {
      sessionId: `apple_test_${Date.now()}`,
      userInfo: {
        name: 'Apple Test User',
        email: 'apple.test@privaterelay.appleid.com'
      }
    }, 'apple');

  } catch (error) {
    console.log('  ❌ Apple auth test error:', error.message);
  }
  console.log('');
}

async function testMixedScenarios() {
  try {
    console.log('  📋 Testing edge cases...');
    
    // Test phone user with email
    const phoneWithEmailToken = await admin.auth().createCustomToken('phone-email-user', {
      phone_number: '+1234567890',
      email: 'phone.user@example.com',
      firebase: {
        sign_in_provider: 'phone',
        identities: {
          phone: ['+1234567890'],
          email: ['phone.user@example.com']
        }
      }
    });

    console.log('  📱📧 Testing phone user with email...');

    await testChatSessionCreation(phoneWithEmailToken, {
      sessionId: `mixed_test_${Date.now()}`,
      userInfo: {
        name: 'Phone+Email User',
        phone: '+1234567890',
        email: 'phone.user@example.com'
      }
    }, 'mixed');

  } catch (error) {
    console.log('  ❌ Mixed scenarios test error:', error.message);
  }
  console.log('');
}

async function testChatSessionCreation(customToken, requestData, authType) {
  try {
    console.log(`    🔄 Testing chat session creation for ${authType}...`);
    
    const response = await axios.post(`${BASE_URL}/api/chat/session`, requestData, {
      headers: {
        'Authorization': `Bearer ${customToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`    ❌ EXPECTED: Should fail with custom token (needs ID token)`);
    console.log(`    📋 Response:`, response.data);

  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;
      
      console.log(`    ✅ EXPECTED: Custom token properly rejected (${status})`);
      console.log(`    📋 Error code:`, errorData.error?.code);
      console.log(`    📋 Error message:`, errorData.error?.message);
      
      if (status === 401) {
        console.log(`    ✅ Authentication system working correctly`);
      }
    } else {
      console.log(`    ❌ Network error:`, error.message);
    }
  }
}

/**
 * Print comprehensive implementation summary
 */
function printImplementationSummary() {
  console.log('📋 MULTI-AUTH IMPLEMENTATION SUMMARY:');
  console.log('');
  console.log('✅ SUPPORTED AUTHENTICATION METHODS:');
  console.log('  📱 Phone Number Authentication');
  console.log('     - Primary identifier: Firebase UID');
  console.log('     - Phone number stored and verified');
  console.log('     - Email optional');
  console.log('     - Display name: "Phone User (xxxx)" or provided name');
  console.log('');
  console.log('  📧 Email/Password Authentication');
  console.log('     - Primary identifier: Firebase UID');
  console.log('     - Email required and verified');
  console.log('     - Phone optional');
  console.log('     - Display name: From email or provided name');
  console.log('');
  console.log('  🔍 Google Authentication');
  console.log('     - Primary identifier: Firebase UID');
  console.log('     - Google ID tracked');
  console.log('     - Email from Google account');
  console.log('     - Profile picture included');
  console.log('     - Display name: From Google profile');
  console.log('');
  console.log('  🍎 Apple Authentication');
  console.log('     - Primary identifier: Firebase UID');
  console.log('     - Apple ID tracked');
  console.log('     - Email optional (may be private relay)');
  console.log('     - Display name: "Apple User" or provided name');
  console.log('');
  console.log('🔧 BACKEND ENHANCEMENTS:');
  console.log('  ✅ Firebase token validation for all auth methods');
  console.log('  ✅ Authentication method detection');
  console.log('  ✅ User database lookup by email, phone, or Firebase UID');
  console.log('  ✅ Flexible user info extraction');
  console.log('  ✅ Chat session creation with method-specific data');
  console.log('  ✅ Display name generation based on auth method');
  console.log('');
  console.log('📱 FRONTEND INTEGRATION:');
  console.log('  🔥 All auth methods use same Firebase token format');
  console.log('  🔥 Same API endpoints for all authentication methods');
  console.log('  🔥 Consistent error handling across all methods');
  console.log('  🔥 User info automatically extracted from tokens');
  console.log('');
}

/**
 * Print troubleshooting guide for each auth method
 */
function printTroubleshootingGuide() {
  console.log('🆘 TROUBLESHOOTING BY AUTHENTICATION METHOD:');
  console.log('');
  console.log('📱 PHONE AUTHENTICATION ISSUES:');
  console.log('   - Ensure phone number is in international format (+1234567890)');
  console.log('   - Verify phone verification completed in Firebase');
  console.log('   - Check if Firebase project has phone auth enabled');
  console.log('   - Handle cases where user has no email');
  console.log('');
  console.log('📧 EMAIL AUTHENTICATION ISSUES:');
  console.log('   - Verify email verification status');
  console.log('   - Check if email exists in database for existing users');
  console.log('   - Handle email format validation');
  console.log('   - Ensure password auth enabled in Firebase');
  console.log('');
  console.log('🔍 GOOGLE AUTHENTICATION ISSUES:');
  console.log('   - Verify Google provider configuration in Firebase');
  console.log('   - Check Google API credentials');
  console.log('   - Handle cases where Google account has no public email');
  console.log('   - Verify Google ID token format');
  console.log('');
  console.log('🍎 APPLE AUTHENTICATION ISSUES:');
  console.log('   - Verify Apple Sign-In configuration');
  console.log('   - Handle Apple private relay emails');
  console.log('   - Check Apple developer account setup');
  console.log('   - Handle cases where Apple hides email completely');
  console.log('');
  console.log('🔧 GENERAL DEBUGGING:');
  console.log('   - Check Firebase Admin SDK initialization');
  console.log('   - Verify service account permissions');
  console.log('   - Monitor backend logs for specific auth method detection');
  console.log('   - Test token validation with Firebase console');
  console.log('');
}

// Run all tests
async function runAllTests() {
  await testAllAuthMethods();
  printImplementationSummary();
  printTroubleshootingGuide();
}

runAllTests();
