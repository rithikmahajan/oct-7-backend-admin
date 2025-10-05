#!/usr/bin/env node

const API_BASE = 'http://localhost:8001/api';

async function testAPI() {
  try {
    console.log('🧪 Testing Orders API...\n');
    
    // Test 1: Health check
    console.log('1. Testing health endpoint...');
    const healthResponse = await fetch(`${API_BASE}/health`);
    const healthData = await healthResponse.json();
    console.log('Health:', healthData);
    
    // Test 2: Try admin orders without token
    console.log('\n2. Testing admin orders without token...');
    const ordersResponse = await fetch(`${API_BASE}/admin/orders`);
    const ordersData = await ordersResponse.json();
    console.log('Orders (no token):', ordersData);
    
    // Test 3: Check if there are any orders in database (direct check)
    console.log('\n3. Testing if any orders exist...');
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testAPI();
