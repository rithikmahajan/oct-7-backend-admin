const fetch = require('node-fetch');

const SHIPROCKET_API_BASE = "https://apiv2.shiprocket.in/v1/external";
const SHIPROCKET_EMAIL = "contact@yoraa.in";
const SHIPROCKET_PASSWORD = "BW^54yx*quTPc5W8";

async function getShiprocketToken() {
  try {
    const response = await fetch(`${SHIPROCKET_API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        email: SHIPROCKET_EMAIL, 
        password: SHIPROCKET_PASSWORD 
      }),
    });
    
    const data = await response.json();
    return response.ok ? data.token : null;
  } catch (error) {
    console.error("❌ Shiprocket Auth Error:", error);
    return null;
  }
}

// Test various endpoints to see what permissions we have
async function testPermissions(token) {
  console.log('🔍 Testing various Shiprocket API endpoints for permissions...\n');
  
  const endpoints = [
    { name: 'User Profile', method: 'GET', url: `${SHIPROCKET_API_BASE}/settings/company/profile` },
    { name: 'Company Pickup Locations', method: 'GET', url: `${SHIPROCKET_API_BASE}/settings/company/pickup` },
    { name: 'Orders List', method: 'GET', url: `${SHIPROCKET_API_BASE}/orders` },
    { name: 'Wallet Balance', method: 'GET', url: `${SHIPROCKET_API_BASE}/wallet/balance` },
    { name: 'Available Couriers', method: 'GET', url: `${SHIPROCKET_API_BASE}/courier/serviceability` },
    { name: 'Account Details', method: 'GET', url: `${SHIPROCKET_API_BASE}/account/details` },
    { name: 'User Details', method: 'GET', url: `${SHIPROCKET_API_BASE}/user/profile` },
  ];
  
  for (const endpoint of endpoints) {
    try {
      console.log(`📡 Testing: ${endpoint.name}`);
      
      const response = await fetch(endpoint.url, {
        method: endpoint.method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      
      if (response.status === 200) {
        console.log(`✅ ${endpoint.name}: SUCCESS (200)`);
        if (endpoint.name === 'Company Pickup Locations') {
          console.log(`   📦 Pickup locations available: ${data.shipping_address?.length || 0}`);
        }
      } else if (response.status === 403) {
        console.log(`❌ ${endpoint.name}: FORBIDDEN (403) - No permissions`);
      } else if (response.status === 404) {
        console.log(`⚠️  ${endpoint.name}: NOT FOUND (404) - Endpoint may not exist`);
      } else {
        console.log(`⚠️  ${endpoint.name}: ${response.status} - ${data.message || 'Unknown error'}`);
      }
      
    } catch (error) {
      console.log(`💥 ${endpoint.name}: ERROR - ${error.message}`);
    }
    
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

// Test order creation endpoint specifically
async function testOrderCreation(token) {
  console.log('\n🧪 Testing Order Creation Endpoint...');
  
  // Test sample order data
  const sampleOrderData = {
    order_id: "TEST-" + Date.now(),
    order_date: new Date().toISOString().split('T')[0],
    pickup_location: "warehouse",
    billing_customer_name: "Test Customer",
    billing_last_name: "Test",
    billing_address: "Test Address",
    billing_city: "Mumbai",
    billing_pincode: "400001",
    billing_state: "Maharashtra",
    billing_country: "India",
    billing_email: "test@example.com",
    billing_phone: "9999999999",
    shipping_is_billing: true,
    order_items: [{
      name: "Test Product",
      sku: "TEST-SKU",
      units: 1,
      selling_price: 100,
    }],
    payment_method: "Prepaid",
    sub_total: 100,
    length: 10,
    breadth: 10,
    height: 10,
    weight: 0.5
  };
  
  try {
    const response = await fetch(`${SHIPROCKET_API_BASE}/orders/create/adhoc`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(sampleOrderData),
    });
    
    const data = await response.json();
    console.log(`📋 Order Creation Status: ${response.status}`);
    console.log(`📋 Response:`, JSON.stringify(data, null, 2));
    
  } catch (error) {
    console.error("❌ Order creation test error:", error);
  }
}

async function main() {
  console.log('🚀 Shiprocket Permissions Diagnostic');
  console.log('=' .repeat(60));
  
  const token = await getShiprocketToken();
  
  if (token) {
    console.log('✅ Token generated successfully\n');
    await testPermissions(token);
    await testOrderCreation(token);
  } else {
    console.log('❌ Failed to get token');
  }
  
  console.log('\n' + '=' .repeat(60));
  console.log('📝 DIAGNOSIS COMPLETE');
  console.log('\n💡 If most endpoints show 403 errors, the account may need:');
  console.log('   1. API access enabled in Shiprocket dashboard');
  console.log('   2. Proper subscription plan with API privileges');
  console.log('   3. Account verification completion');
  console.log('   4. Contact Shiprocket support for API activation');
}

main().catch(console.error);
