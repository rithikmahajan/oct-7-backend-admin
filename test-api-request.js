const axios = require('axios');

async function testBackendAPI() {
  const API_BASE_URL = 'http://localhost:8001'; // or your backend URL
  
  // Test data exactly as sent from frontend
  const testData = {
    amount: 50,
    cart: [
      {
        id: "68da56fc0561b958f6694e35",
        name: "Product 48",
        quantity: 1,
        price: 0,
        size: "small",
        sku: "PRODUCT48-SMALL-1759589167579-0",
        description: "This is a description for Product 48."
      }
    ],
    staticAddress: {
      firstName: "Rithik",
      lastName: "Mahajan",
      email: "R@gmail.com",
      phoneNumber: "+917006114695",
      address: "Ddd",
      pinCode: "180001",
      addressLine2: "",
      city: "Jammu",
      state: "Jammu",
      country: "India",
      addressType: "HOME",
      landmark: ""
    },
    orderNotes: "Delivery via Free Delivery",
    paymentMethod: "razorpay"
  };

  try {
    console.log('🔍 Testing backend API...');
    console.log('Request data:', JSON.stringify(testData, null, 2));
    
    // First check if backend is running
    try {
      const healthCheck = await axios.get(`${API_BASE_URL}/api/health`);
      console.log('✅ Backend is running:', healthCheck.data);
    } catch (healthError) {
      console.log('⚠️ Health check failed, trying direct request...');
    }
    
    // Make the actual request (this will fail without auth token, but we can see the error)
    const response = await axios.post(`${API_BASE_URL}/api/razorpay/create-order`, testData, {
      headers: {
        'Content-Type': 'application/json',
        // Add a dummy auth token - this will fail but we can see what happens
        'Authorization': 'Bearer dummy-token'
      }
    });
    
    console.log('✅ Response:', response.data);
    
  } catch (error) {
    console.error('❌ API Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
    });
    
    if (error.response?.status === 500) {
      console.error('🚨 500 ERROR DETAILS:', error.response.data);
    } else if (error.response?.status === 401) {
      console.log('🔐 Expected 401 - Need valid auth token');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('🔌 Backend not running on', API_BASE_URL);
      console.log('Make sure to start the backend server first');
    }
  }
}

testBackendAPI();
