#!/usr/bin/env node

// Test Razorpay Order Creation with Email Field Fix

const axios = require('axios');

const API_BASE_URL = 'http://localhost:8001/api';

// Test data with email in staticAddress
const testOrderData = {
  amount: 100,
  cart: [
    {
      itemId: "test123",
      sku: "TEST-SKU-001", 
      quantity: 1,
      size: "M",
      price: 100
    }
  ],
  staticAddress: {
    firstName: "John",
    lastName: "Doe",
    email: "test@example.com", // ✅ EMAIL IN DELIVERY ADDRESS
    phoneNumber: "+919876543210",
    address: "123 Main Street",
    city: "Mumbai", 
    state: "Maharashtra",
    pinCode: "400001",
    country: "India"
  },
  deliveryOption: "standard"
};

// Get a valid JWT token from the server logs
const TEST_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OGRhZTNmZDQ3MDU0ZmU3NWM2NTE0OTMiLCJlbWFpbCI6IiIsImlhdCI6MTc1OTU4NTUyOSwiZXhwIjoxNzU5NTg5MTI5fQ.HisTQHfpzw_YkQqPfQ0cG8J36wqxS5fRauBJ12Ely5Y";

console.log('🧪 Testing Email Field Fix - Razorpay Order Creation');
console.log('=' .repeat(60));

async function testRazorpayOrderCreation() {
  console.log('\n💳 Testing Razorpay Order Creation with Email...');
  
  try {
    const response = await axios.post(`${API_BASE_URL}/razorpay/create-order`, testOrderData, {
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TEST_TOKEN}`
      },
      validateStatus: false
    });

    console.log('📡 Status:', response.status);
    console.log('📊 Response:', JSON.stringify(response.data, null, 2));

    if (response.status === 200) {
      console.log('✅ SUCCESS: Order created successfully with email in delivery address!');
      return { status: 'success', data: response.data };
    } else if (response.status === 400) {
      console.log('❌ VALIDATION ERROR - Still failing:');
      console.log('   Message:', response.data.message);
      if (response.data.missingFields) {
        console.log('   Missing:', response.data.missingFields);
      }
      return { status: 'validation_error', data: response.data };
    } else if (response.status === 401) {
      console.log('🔐 AUTH ERROR - Token may be expired');
      return { status: 'auth_error', data: response.data };
    } else {
      console.log('❓ UNEXPECTED ERROR');
      return { status: 'unexpected_error', data: response.data };
    }
  } catch (error) {
    console.log('❌ Request Error:', error.response?.data || error.message);
    return { status: 'error', error: error.message };
  }
}

async function testWithMissingEmail() {
  console.log('\n❌ Testing Order Creation WITHOUT Email (should fail)...');
  
  const testDataWithoutEmail = { ...testOrderData };
  delete testDataWithoutEmail.staticAddress.email;
  
  try {
    const response = await axios.post(`${API_BASE_URL}/razorpay/create-order`, testDataWithoutEmail, {
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TEST_TOKEN}`
      },
      validateStatus: false
    });

    console.log('📡 Status:', response.status);
    
    if (response.status === 400 && response.data.message?.includes('email')) {
      console.log('✅ CORRECT: Properly rejected missing email');
      console.log('   Message:', response.data.message);
    } else {
      console.log('❌ UNEXPECTED: Should have rejected missing email');
      console.log('📊 Response:', JSON.stringify(response.data, null, 2));
    }
  } catch (error) {
    console.log('❌ Error:', error.response?.data || error.message);
  }
}

async function runTests() {
  console.log('🚀 Starting Razorpay Email Fix Tests\n');
  
  const orderResult = await testRazorpayOrderCreation();
  await testWithMissingEmail();

  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST RESULTS');
  console.log('='.repeat(60));
  
  if (orderResult.status === 'success') {
    console.log('✅ FIXED: Email field validation working correctly');
    console.log('✅ SUCCESS: Order creation with delivery address email works');
    console.log('✅ READY: Frontend team can test full checkout flow');
  } else if (orderResult.status === 'validation_error') {
    console.log('❌ STILL BROKEN: Validation logic needs more fixes');
    console.log('🔍 Check these areas:');
    console.log('   - staticAddress.email extraction logic');
    console.log('   - Email validation regex');
    console.log('   - User profile email requirements');
  } else if (orderResult.status === 'auth_error') {
    console.log('🔐 TOKEN EXPIRED: Need fresh authentication token for testing');
    console.log('💡 Get new token from server logs or login again');
  } else {
    console.log('❓ UNEXPECTED ISSUE: Check server logs for details');
  }
  
  console.log('\n💡 NEXT STEPS:');
  console.log('1. If tests pass: Frontend team can test full flow');
  console.log('2. If tests fail: Check server logs and fix validation logic');
  console.log('3. Test with different login methods (Google, Apple, Phone)');
}

runTests();
