const fetch = require('node-fetch');

const SHIPROCKET_API_BASE = "https://apiv2.shiprocket.in/v1/external";
const SHIPROCKET_EMAIL = "contact@yoraa.in";
const SHIPROCKET_PASSWORD = "BW^54yx*quTPc5W8";

// Test the exact function used in paymentController
async function getShiprocketToken() {
  try {
    console.log('🔐 Testing Shiprocket token generation...');
    
    const response = await fetch(`${SHIPROCKET_API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        email: SHIPROCKET_EMAIL, 
        password: SHIPROCKET_PASSWORD 
      }),
    });
    
    const data = await response.json();
    console.log('📋 Auth Response Status:', response.status);
    console.log('📋 Auth Response:', JSON.stringify(data, null, 2));
    
    if (response.ok && data.token) {
      console.log('✅ Token generated successfully');
      console.log('🎫 Token (first 50 chars):', data.token.substring(0, 50) + '...');
      return data.token;
    } else {
      console.log('❌ Token generation failed');
      return null;
    }
  } catch (error) {
    console.error("❌ Shiprocket Auth Error:", error);
    return null;
  }
}

// Test a basic API call with the token
async function testTokenValidity(token) {
  try {
    console.log('\n🧪 Testing token validity with orders endpoint...');
    
    const response = await fetch(`${SHIPROCKET_API_BASE}/orders`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    });
    
    const data = await response.json();
    console.log('📋 Orders API Status:', response.status);
    console.log('📋 Orders API Response:', JSON.stringify(data, null, 2));
    
    return response.status;
  } catch (error) {
    console.error("❌ Token validation error:", error);
    return null;
  }
}

// Main test
async function main() {
  console.log('🚀 Testing Shiprocket Token Issue');
  console.log('=' .repeat(50));
  
  const token = await getShiprocketToken();
  
  if (token) {
    await testTokenValidity(token);
  }
  
  console.log('\n' + '=' .repeat(50));
  console.log('🏁 Test Complete');
}

main().catch(console.error);
