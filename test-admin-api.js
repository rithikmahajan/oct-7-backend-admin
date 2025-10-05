#!/usr/bin/env node

/**
 * Test Admin Orders API with authentication
 */

const API_BASE = 'http://localhost:8001/api';

async function testAdminAPI() {
  try {
    console.log('🧪 Testing Admin Orders API...\n');

    // Test without authentication first
    console.log('📡 Testing GET /admin/orders (without auth)');
    let response = await fetch(`${API_BASE}/admin/orders`);
    let data = await response.json();
    
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));

    if (response.status === 401) {
      console.log('\n✅ Authentication required (expected)');
      
      // Test with admin token
      console.log('\n📡 Testing GET /admin/orders (with admin token)');
      const adminToken = 'admin-token-2024'; // From server.env
      
      response = await fetch(`${API_BASE}/admin/orders`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      data = await response.json();
      console.log('Status:', response.status);
      console.log('Response:', JSON.stringify(data, null, 2));
      
      if (response.ok && data.success) {
        console.log(`\n✅ Found ${data.data?.length || 0} orders`);
        if (data.data && data.data.length > 0) {
          console.log('\n📄 First Order Sample:');
          const order = data.data[0];
          console.log('- Order ID:', order._id);
          console.log('- Order Number:', order.order_number);
          console.log('- Customer:', order.customer?.name);
          console.log('- Status:', order.order_status);
          console.log('- Amount:', order.pricing?.total_amount);
        }
      }
    }

    // Test statistics endpoint
    console.log('\n📡 Testing GET /admin/orders/statistics');
    response = await fetch(`${API_BASE}/admin/orders/statistics`, {
      headers: {
        'Authorization': `Bearer admin-token-2024`,
        'Content-Type': 'application/json'
      }
    });
    
    data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testAdminAPI();
