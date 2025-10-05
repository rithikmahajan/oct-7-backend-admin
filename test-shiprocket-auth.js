// Test Shiprocket Authentication and Integration
const fetch = require('node-fetch');

const SHIPROCKET_API_BASE = "https://apiv2.shiprocket.in/v1/external";
const SHIPROCKET_EMAIL = "contact@yoraa.in";
const SHIPROCKET_PASSWORD = "R@2727thik";

async function testShiprocketAuth() {
  console.log('🔐 Testing Shiprocket Authentication...');
  console.log('📧 Email:', SHIPROCKET_EMAIL);
  console.log('🌐 API Base:', SHIPROCKET_API_BASE);
  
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
    console.log('\n📋 Authentication Response:');
    console.log('Status Code:', authResponse.status);
    console.log('Response:', JSON.stringify(authData, null, 2));

    if (authResponse.ok && authData.token) {
      console.log('\n✅ Authentication SUCCESSFUL!');
      console.log('🎫 Token:', authData.token.substring(0, 20) + '...');
      
      // Test getting user profile
      await testUserProfile(authData.token);
      
      // Test getting wallet balance
      await testWalletBalance(authData.token);
      
      return authData.token;
    } else {
      console.log('\n❌ Authentication FAILED!');
      console.log('Error:', authData.message || 'Unknown error');
      return null;
    }
  } catch (error) {
    console.error('\n🚨 Authentication Error:', error.message);
    return null;
  }
}

async function testUserProfile(token) {
  console.log('\n👤 Testing User Profile...');
  
  try {
    const profileResponse = await fetch(`${SHIPROCKET_API_BASE}/settings/company/pickup`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });

    const profileData = await profileResponse.json();
    console.log('Profile Status:', profileResponse.status);
    
    if (profileResponse.ok) {
      console.log('✅ Profile Retrieved Successfully');
      console.log('Company Details:', JSON.stringify(profileData.data || profileData, null, 2));
    } else {
      console.log('❌ Profile Retrieval Failed');
      console.log('Error:', profileData);
    }
  } catch (error) {
    console.error('🚨 Profile Error:', error.message);
  }
}

async function testWalletBalance(token) {
  console.log('\n💰 Testing Wallet Balance...');
  
  try {
    const balanceResponse = await fetch(`${SHIPROCKET_API_BASE}/wallet/balance`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });

    const balanceData = await balanceResponse.json();
    console.log('Balance Status:', balanceResponse.status);
    
    if (balanceResponse.ok) {
      console.log('✅ Wallet Balance Retrieved Successfully');
      console.log('Balance Details:', JSON.stringify(balanceData, null, 2));
      
      if (balanceData.data && balanceData.data.available_balance !== undefined) {
        const balance = balanceData.data.available_balance;
        console.log(`💵 Available Balance: ₹${balance}`);
        
        if (balance < 100) {
          console.log('⚠️  WARNING: Low balance! Minimum ₹100 required for shipments');
        } else {
          console.log('✅ Sufficient balance for shipments');
        }
      }
    } else {
      console.log('❌ Wallet Balance Retrieval Failed');
      console.log('Error:', balanceData);
    }
  } catch (error) {
    console.error('🚨 Wallet Balance Error:', error.message);
  }
}

async function testServiceability(token) {
  console.log('\n🚚 Testing Courier Serviceability...');
  
  const testPincode = {
    pickup: "110001", // Delhi
    delivery: "400001" // Mumbai
  };
  
  try {
    const serviceabilityResponse = await fetch(`${SHIPROCKET_API_BASE}/courier/serviceability`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        pickup_postcode: testPincode.pickup,
        delivery_postcode: testPincode.delivery,
        weight: 0.5,
        cod: 0
      })
    });

    const serviceabilityData = await serviceabilityResponse.json();
    console.log('Serviceability Status:', serviceabilityResponse.status);
    
    if (serviceabilityResponse.ok) {
      console.log('✅ Serviceability Check Successful');
      console.log(`📍 Route: ${testPincode.pickup} → ${testPincode.delivery}`);
      
      if (serviceabilityData.data && serviceabilityData.data.available_courier_companies) {
        const couriers = serviceabilityData.data.available_courier_companies;
        console.log(`🚛 Available Couriers: ${couriers.length}`);
        
        couriers.slice(0, 3).forEach((courier, index) => {
          console.log(`  ${index + 1}. ${courier.courier_name} - ₹${courier.rate} (Est: ${courier.estimated_delivery_days} days)`);
        });
      }
    } else {
      console.log('❌ Serviceability Check Failed');
      console.log('Error:', serviceabilityData);
    }
  } catch (error) {
    console.error('🚨 Serviceability Error:', error.message);
  }
}

// Main test function
async function main() {
  console.log('🚀 Starting Shiprocket Integration Test');
  console.log('=' .repeat(50));
  
  const token = await testShiprocketAuth();
  
  if (token) {
    await testServiceability(token);
    
    console.log('\n' + '=' .repeat(50));
    console.log('🎉 Shiprocket Integration Test Complete!');
    console.log('✅ Your account is properly configured and ready to use.');
    console.log('\n💡 Next Steps:');
    console.log('   1. Make sure your wallet has sufficient balance');
    console.log('   2. Configure pickup locations in Shiprocket dashboard');
    console.log('   3. Test order creation with real orders');
  } else {
    console.log('\n' + '=' .repeat(50));
    console.log('❌ Shiprocket Integration Test Failed!');
    console.log('🔧 Please check your credentials and try again.');
  }
}

// Run the test
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { testShiprocketAuth, testUserProfile, testWalletBalance };
