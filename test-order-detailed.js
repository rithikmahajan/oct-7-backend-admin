// Import fetch for Node.js (if needed)
const fetch = require('node-fetch').default || require('node-fetch') || globalThis.fetch;

// Shiprocket credentials - Official API Credentials from Email
const SHIPROCKET_EMAIL = 'contact@yoraa.in';
const SHIPROCKET_PASSWORD = 'BW^54yx*quTPc5W8';
const SHIPROCKET_API_BASE = 'https://apiv2.shiprocket.in/v1/external';

console.log('🔐 Testing Shiprocket Authentication...');
console.log('📧 Email:', SHIPROCKET_EMAIL);

// Authenticate and get token
async function authenticateAndTest() {
  try {
    const authResponse = await fetch(`${SHIPROCKET_API_BASE}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: SHIPROCKET_EMAIL,
        password: SHIPROCKET_PASSWORD
      }),
    });

    const authData = await authResponse.json();
    console.log('� Response Status:', authResponse.status);
    console.log('📋 Parsed Response:', JSON.stringify(authData, null, 2));
    
    if (authResponse.ok && authData.token) {
      console.log('✅ Token received successfully');
      
      // Now test order creation with this token
      await testOrderCreation(authData.token);
    } else {
      console.log('❌ No token in response');
    }
  } catch (error) {
    console.error('❌ Authentication Error:', error.message);
  }
}

// Start the authentication
authenticateAndTest();

// Test order creation with token
async function testOrderCreation(token) {
  console.log('\n📦 Testing Order Creation...');
  
  const testOrderData = {
    order_id: 'TEST_ORDER_' + Date.now(),
    order_date: new Date().toISOString().split('T')[0],
    pickup_location: 'warehouse',
    billing_customer_name: 'Test Customer',
    billing_last_name: 'Test',
    billing_address: 'Test Address',
    billing_city: 'Test City',
    billing_pincode: '110001',
    billing_state: 'Delhi',
    billing_country: 'India',
    billing_email: 'test@test.com',
    billing_phone: '9999999999',
    shipping_is_billing: true,
    order_items: [{
      name: 'Test Product',
      sku: 'TEST_SKU',
      units: 1,
      selling_price: 100
    }],
    payment_method: 'Prepaid',
    sub_total: 100,
    length: 10,
    breadth: 10,
    height: 10,
    weight: 0.5
  };

  try {
    const orderResponse = await fetch(`${SHIPROCKET_API_BASE}/orders/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify(testOrderData)
    });

    const orderData = await orderResponse.json();
    console.log('📊 Order Creation Status:', orderResponse.status);
    console.log('📋 Parsed Order Response:', JSON.stringify(orderData, null, 2));
    
    if (orderResponse.status === 200 || orderResponse.status === 201) {
      console.log('🎉 ORDER CREATION SUCCESSFUL!');
    } else if (orderResponse.status === 403) {
      console.log('❌ 403 Forbidden - API permissions issue');
      console.log('💡 This means your API user settings in Shiprocket dashboard need adjustment');
    } else {
      console.log('❌ Order creation failed with status:', orderResponse.status);
    }
  } catch (error) {
    console.error('❌ Order Creation Request Error:', error.message);
  }
}
