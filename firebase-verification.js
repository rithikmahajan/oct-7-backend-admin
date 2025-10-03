// Firebase Configuration Verification Script
// Run this in browser console on https://yoraa.in.net

console.log('🔍 Firebase Configuration Verification Starting...');

// 1. Check current domain
console.log('📍 Current Domain:', window.location.hostname);
console.log('📍 Full URL:', window.location.href);

// 2. Check if Firebase is loaded
if (typeof firebase !== 'undefined') {
  console.log('✅ Firebase SDK loaded');
  
  // 3. Check Firebase app configuration
  if (firebase.apps.length > 0) {
    const config = firebase.apps[0].options;
    console.log('🔧 Firebase Config:');
    console.log('   Project ID:', config.projectId);
    console.log('   Auth Domain:', config.authDomain);
    console.log('   API Key:', config.apiKey ? '***' + config.apiKey.slice(-4) : 'Missing');
  } else {
    console.log('❌ No Firebase apps initialized');
  }
  
  // 4. Check Auth instance
  try {
    const auth = firebase.auth();
    console.log('✅ Firebase Auth initialized');
    console.log('🔐 Current Auth State:', auth.currentUser ? 'Authenticated' : 'Not authenticated');
  } catch (error) {
    console.log('❌ Firebase Auth error:', error.message);
  }
  
} else {
  console.log('❌ Firebase SDK not loaded');
}

// 5. Check reCAPTCHA
if (typeof grecaptcha !== 'undefined') {
  console.log('✅ reCAPTCHA loaded');
} else {
  console.log('⚠️ reCAPTCHA not loaded yet (may load on demand)');
}

// 6. Check for reCAPTCHA container
const recaptchaContainer = document.getElementById('recaptcha-container');
if (recaptchaContainer) {
  console.log('✅ reCAPTCHA container found');
} else {
  console.log('❌ reCAPTCHA container missing - add <div id="recaptcha-container"></div> to HTML');
}

// 7. Test phone number format
const testPhone = '7006114695';
const formattedPhone = testPhone.startsWith('+') ? testPhone : `+91${testPhone}`;
console.log('📱 Test phone formatted:', formattedPhone);

// 8. Check for common domain issues
if (window.location.hostname === 'yoraa.in.net') {
  console.log('✅ Running on production domain');
} else if (window.location.hostname.includes('localhost')) {
  console.log('⚠️ Running on localhost - SMS may not work in production mode');
} else {
  console.log('⚠️ Running on unexpected domain:', window.location.hostname);
}

// 9. Test Firebase connection
console.log('🧪 Testing Firebase connection...');
fetch('https://identitytoolkit.googleapis.com/v1/projects/' + 'yoraa-android-ios' + '/accounts:lookup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ idToken: 'test' })
})
.then(response => {
  console.log('✅ Firebase API accessible (status:', response.status, ')');
})
.catch(error => {
  console.log('⚠️ Firebase API test result:', error.message);
});

console.log('🔍 Verification complete. Check results above.');
console.log('📋 Next steps:');
console.log('   1. If domain issues: Add yoraa.in.net to Firebase authorized domains');
console.log('   2. If reCAPTCHA issues: Check Firebase console reCAPTCHA settings');
console.log('   3. If SMS issues: Verify Firebase Blaze billing plan');
console.log('   4. Test OTP with phone: +917006114695');
