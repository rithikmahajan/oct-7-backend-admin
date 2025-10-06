// Test Shiprocket Login and Logout Functionality
const fetch = require('node-fetch');

const SHIPROCKET_API_BASE = "https://apiv2.shiprocket.in/v1/external";
const SHIPROCKET_EMAIL = "contact@yoraa.in";
const SHIPROCKET_PASSWORD = "BW^54yx*quTPc5W8";

async function testShiprocketLoginLogout() {
  console.log('🔐 Testing Shiprocket Login/Logout Flow...');
  console.log('=' .repeat(60));
  
  try {
    // Step 1: Login and get token
    console.log('\n📝 Step 1: Testing LOGIN...');
    const loginResponse = await fetch(`${SHIPROCKET_API_BASE}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: SHIPROCKET_EMAIL,
        password: SHIPROCKET_PASSWORD
      }),
    });

    const loginData = await loginResponse.json();
    console.log('🌐 Login Status Code:', loginResponse.status);
    
    if (loginResponse.ok && loginData.token) {
      console.log('✅ LOGIN SUCCESSFUL!');
      console.log('🎫 Token received:', loginData.token.substring(0, 30) + '...');
      console.log('👤 User ID:', loginData.id);
      console.log('🏢 Company ID:', loginData.company_id);
      console.log('📧 Email:', loginData.email);
      
      const token = loginData.token;
      
      // Step 2: Test token validity by making an API call
      console.log('\n🔍 Step 2: Testing TOKEN VALIDITY...');
      const profileResponse = await fetch(`${SHIPROCKET_API_BASE}/settings/company/pickup`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      
      if (profileResponse.ok) {
        console.log('✅ Token is VALID - API call successful');
      } else {
        console.log('⚠️  Token validation failed:', profileResponse.status);
      }
      
      // Step 3: Test logout
      console.log('\n🚪 Step 3: Testing LOGOUT...');
      const logoutResponse = await fetch(`${SHIPROCKET_API_BASE}/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      
      console.log('🌐 Logout Status Code:', logoutResponse.status);
      
      if (logoutResponse.ok) {
        console.log('✅ LOGOUT SUCCESSFUL!');
        
        // Step 4: Test if token is invalidated
        console.log('\n🔒 Step 4: Testing TOKEN INVALIDATION...');
        const testResponse = await fetch(`${SHIPROCKET_API_BASE}/settings/company/pickup`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          }
        });
        
        if (testResponse.status === 401) {
          console.log('✅ Token successfully INVALIDATED after logout');
        } else {
          console.log('⚠️  Token may still be active:', testResponse.status);
        }
        
      } else {
        const logoutData = await logoutResponse.json();
        console.log('❌ LOGOUT FAILED!');
        console.log('Error:', logoutData);
      }
      
    } else {
      console.log('❌ LOGIN FAILED!');
      console.log('Error:', loginData.message || 'Unknown error');
      console.log('Response:', loginData);
    }
    
  } catch (error) {
    console.error('\n🚨 Test Error:', error.message);
  }
  
  console.log('\n' + '=' .repeat(60));
  console.log('🏁 Test Complete!');
}

// Run the test
if (require.main === module) {
  testShiprocketLoginLogout().catch(console.error);
}

module.exports = { testShiprocketLoginLogout };
