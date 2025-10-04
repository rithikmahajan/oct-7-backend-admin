const http = require('http');

function testRazorpayResponse() {
  // Test with the exact frontend payload structure
  const data = JSON.stringify({
    amount: 2617,
    cart: [{
      id: "68da56fc0561b958f6694e31",
      name: "Product Name",
      quantity: 1,
      price: 2617,
      size: "M",
      sku: "SKU_CODE",
      image: "image_url",
      originalPrice: 2617,
      discountedPrice: 2617
    }],
    staticAddress: {
      firstName: "John",
      lastName: "Doe",
      address: "123 Main Street",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      pinCode: "400001",
      phoneNumber: "+911234567890",
      email: "john.doe@example.com"
    }
  });

  const options = {
    hostname: 'localhost',
    port: 8001,
    path: '/api/razorpay/create-order',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length,
      'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OGRhZTNmZDQ3MDU0ZmU3NWM2NTE0OTMiLCJlbWFpbCI6IiIsImlhdCI6MTc1OTU5MDYzOSwiZXhwIjoxNzU5NTk0MjM5fQ.amF7_kdepenOnJkO7FeGA5tmX6oRBy5LdIxH2-UtTSA'
    }
  };

  console.log('🚀 Testing Razorpay Order Creation...');
  console.log('📤 Request payload:');
  console.log(JSON.stringify(JSON.parse(data), null, 2));

  const req = http.request(options, (res) => {
    let body = '';

    res.on('data', (chunk) => {
      body += chunk;
    });

    res.on('end', () => {
      console.log('\n📥 Response Status:', res.statusCode);
      console.log('📥 Response Headers:', res.headers);
      
      try {
        const responseData = JSON.parse(body);
        console.log('✅ Response Data:', JSON.stringify(responseData, null, 2));
        
        // Check the response structure based on frontend expectations
        if (res.statusCode === 200) {
          if (responseData.id && responseData.amount && responseData.currency) {
            console.log('🎉 SUCCESS: Razorpay order created successfully!');
            console.log(`💰 Amount: ₹${responseData.amount} (${responseData.currency})`);
            console.log(`🆔 Order ID: ${responseData.id}`);
            
            // Check if response matches frontend expectations
            const frontendExpected = {
              id: true,
              amount: true,
              currency: true,
              status: true,
              customer_details: true
            };
            
            Object.keys(frontendExpected).forEach(key => {
              if (responseData[key]) {
                console.log(`✅ ${key}: Present`);
              } else {
                console.log(`❌ ${key}: Missing`);
              }
            });
          } else {
            console.log('❌ ISSUE: Response missing required fields');
          }
        } else {
          console.log('❌ ERROR: Request failed with status', res.statusCode);
        }
      } catch (error) {
        console.log('❌ Failed to parse JSON response');
        console.log('Raw response body:', body);
      }
    });
  });

  req.on('error', (error) => {
    console.error('❌ Request Error:', error.message);
  });

  req.write(data);
  req.end();
}

testRazorpayResponse();
