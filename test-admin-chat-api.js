#!/usr/bin/env node

/**
 * Test script to check admin chat API endpoints
 */

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:8001';

// Mock admin token (you'll need to replace this with a real admin token)
const ADMIN_TOKEN = 'your-admin-token-here'; // Replace with actual admin token

async function testAdminChatEndpoints() {
  console.log('🧪 Testing Admin Chat API Endpoints');
  console.log('=====================================');

  try {
    console.log('\n1. Testing /api/chat/admin/active-sessions...');
    
    const activeSessionsResponse = await axios.get(`${BASE_URL}/api/chat/admin/active-sessions`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Active sessions response:', {
      status: activeSessionsResponse.status,
      success: activeSessionsResponse.data.success,
      sessionCount: activeSessionsResponse.data.data?.sessions?.length || 0
    });

    if (activeSessionsResponse.data.data?.sessions?.length > 0) {
      const testSession = activeSessionsResponse.data.data.sessions[0];
      console.log('\n📋 Test session found:', {
        sessionId: testSession.sessionId,
        status: testSession.status,
        userInfo: testSession.userInfo?.name || 'Unknown'
      });

      console.log('\n2. Testing /api/chat/admin/session/:sessionId...');
      
      const sessionDetailsResponse = await axios.get(`${BASE_URL}/api/chat/admin/session/${testSession.sessionId}`, {
        headers: {
          'Authorization': `Bearer ${ADMIN_TOKEN}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Session details response:', {
        status: sessionDetailsResponse.status,
        success: sessionDetailsResponse.data.success,
        messageCount: sessionDetailsResponse.data.data?.messageCount || 0
      });

      console.log('\n3. Testing /api/chat/admin/message (send message)...');
      
      const sendMessageResponse = await axios.post(`${BASE_URL}/api/chat/admin/message`, {
        sessionId: testSession.sessionId,
        message: 'Hello! This is a test message from the admin.',
        messageType: 'text'
      }, {
        headers: {
          'Authorization': `Bearer ${ADMIN_TOKEN}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Send message response:', {
        status: sendMessageResponse.status,
        success: sendMessageResponse.data.success,
        messageId: sendMessageResponse.data.data?.messageId
      });

    } else {
      console.log('⚠️ No active sessions found to test with');
    }

  } catch (error) {
    if (error.response) {
      console.log('❌ API Error:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    } else {
      console.log('❌ Network Error:', error.message);
    }
  }
}

console.log('🚀 Starting admin chat API tests...');
console.log('⚠️ Make sure to replace ADMIN_TOKEN with a real admin token!');

testAdminChatEndpoints().then(() => {
  console.log('\n✅ Admin chat API tests completed!');
}).catch((error) => {
  console.error('❌ Test script failed:', error);
});
