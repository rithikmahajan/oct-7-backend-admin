const https = require('https');
const querystring = require('querystring');

// Shiprocket credentials
const SHIPROCKET_EMAIL = 'contact@yoraa.in';
const SHIPROCKET_PASSWORD = 'SHIPROCKET_PASS#84';

// Function to authenticate and get token
function authenticateShiprocket() {
  return new Promise((resolve, reject) => {
    const postData = querystring.stringify({
      email: SHIPROCKET_EMAIL,
      password: SHIPROCKET_PASSWORD
    });

    const options = {
      hostname: 'apiv2.shiprocket.in',
      port: 443,
      path: '/v1/external/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.token) {
            resolve(response.token);
          } else {
            reject(new Error('No token received'));
          }
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Test order creation endpoint
async function testOrderCreation() {
  try {
    console.log('🔐 Getting authentication token...');
    const token = await authenticateShiprocket();
    console.log('✅ Token received');

    console.log('📦 Testing order creation endpoint...');
    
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

    const postData = JSON.stringify(testOrderData);

    const options = {
      hostname: 'apiv2.shiprocket.in',
      port: 443,
      path: '/v1/external/orders/create',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log('📊 Order Creation Response:');
        console.log('Status Code:', res.statusCode);
        try {
          const response = JSON.parse(data);
          console.log('Response:', JSON.stringify(response, null, 2));
          
          if (res.statusCode === 200 || res.statusCode === 201) {
            console.log('✅ ORDER CREATION TEST SUCCESSFUL!');
          } else {
            console.log('❌ Order creation failed with status:', res.statusCode);
          }
        } catch (error) {
          console.log('Raw response:', data);
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Request error:', error);
    });

    req.write(postData);
    req.end();

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testOrderCreation();
