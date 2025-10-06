#!/usr/bin/env node

/**
 * Test script to diagnose the chat rating API endpoint
 * This script will help identify why the POST /api/chat/rating is returning 500 error
 */

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:8001'; // Adjust if your server runs on a different port
const TEST_SESSION_ID = 'chat_1759757068380_2mk5paq64';

// Test data that matches the frontend request
const testRatingData = {
  sessionId: TEST_SESSION_ID,
  rating: 4,
  feedback: "",
  timestamp: "2025-10-06T13:24:49.471Z"
};

// Mock Firebase tokens for different auth methods
const mockTokens = {
  phone: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.phone_user_mock_token',
  google: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.google_user_mock_token',
  apple: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.apple_user_mock_token',
  email: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.email_user_mock_token'
};

console.log('🔍 Chat Rating API Diagnostic Tool');
console.log('=====================================');

async function testChatRatingEndpoint() {
  try {
    console.log('\n1. Testing basic server connectivity...');
    
    // Test 1: Check if server is running
    try {
      const healthResponse = await axios.get(`${BASE_URL}/health`);
      console.log('✅ Server is running:', healthResponse.data);
    } catch (error) {
      console.log('❌ Server connectivity failed:', error.message);
      return;
    }

    console.log('\n2. Testing chat rating endpoint without authentication...');
    
    // Test 2: Test the rating endpoint without token (should fail with 401 or similar)
    try {
      const response = await axios.post(`${BASE_URL}/api/chat/rating`, testRatingData);
      console.log('🎯 Rating endpoint response (no auth):', response.data);
    } catch (error) {
      if (error.response) {
        console.log('🔍 Expected error (no auth):', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data
        });
        
        if (error.response.status === 500) {
          console.log('🚨 FOUND THE ISSUE: 500 error without authentication - this suggests the middleware is crashing');
        }
      } else {
        console.log('❌ Network error:', error.message);
      }
    }

    console.log('\n3. Testing with a mock Firebase token...');
    
    // Test 3: Test with mock token (will fail but might show different error)
    try {
      const response = await axios.post(`${BASE_URL}/api/chat/rating`, testRatingData, {
        headers: {
          'Authorization': 'Bearer fake-firebase-token-for-testing',
          'Content-Type': 'application/json'
        }
      });
      console.log('🎯 Rating endpoint response (mock auth):', response.data);
    } catch (error) {
      if (error.response) {
        console.log('🔍 Expected error (mock auth):', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data
        });
      } else {
        console.log('❌ Network error:', error.message);
      }
    }

    console.log('\n4. Testing other chat endpoints for comparison...');
    
    // Test 4: Test health endpoint
    try {
      const response = await axios.get(`${BASE_URL}/api/chat/health`);
      console.log('✅ Chat health endpoint working:', response.data);
    } catch (error) {
      if (error.response) {
        console.log('❌ Chat health endpoint error:', {
          status: error.response.status,
          data: error.response.data
        });
      } else {
        console.log('❌ Network error:', error.message);
      }
    }

  } catch (error) {
    console.error('❌ Diagnostic failed:', error.message);
  }
}

console.log('\n🚀 Starting diagnostic...');
console.log('Target URL:', `${BASE_URL}/api/chat/rating`);
console.log('Test data:', JSON.stringify(testRatingData, null, 2));

testChatRatingEndpoint().then(() => {
  console.log('\n✅ Diagnostic complete!');
  console.log('\n💡 Next steps:');
  console.log('1. If you see 500 errors, check the server logs for the actual error');
  console.log('2. Make sure MongoDB is running and connected');
  console.log('3. Verify Firebase Admin SDK is properly configured');
  console.log('4. Check if ChatSession and ChatRating models are working');
}).catch((error) => {
  console.error('❌ Diagnostic script failed:', error);
});
