const axios = require('axios');

const BASE_URL = 'http://localhost:8080';

// Test script to verify Apple Sign In and Cart/Wishlist flow
async function testAuthenticatedFlow() {
  console.log('🧪 Testing Apple Sign In + Cart/Wishlist Flow\n');

  try {
    // Step 1: Simulate Apple Sign In (you'll need a real Firebase ID token)
    console.log('1️⃣ Testing Apple Sign In...');
    const mockFirebaseToken = 'your-actual-firebase-id-token-here';
    
    // Uncomment when you have a real token:
    /*
    const authResponse = await axios.post(`${BASE_URL}/api/auth/login/firebase`, {
      idToken: mockFirebaseToken
    });
    
    if (authResponse.data.success) {
      console.log('✅ Apple Sign In successful');
      console.log('👤 User:', authResponse.data.data.user.email);
      console.log('🎫 Token received');
      
      const token = authResponse.data.data.token;
      const headers = { Authorization: `Bearer ${token}` };
      
      // Step 2: Test adding to cart
      console.log('\n2️⃣ Testing Add to Cart...');
      try {
        const cartResponse = await axios.post(`${BASE_URL}/api/cart/`, {
          itemId: '60f3b4b4b4b4b4b4b4b4b4b4', // Replace with actual item ID
          size: 'M',
          sku: 'TEST-SKU-001',
          quantity: 1
        }, { headers });
        
        console.log('✅ Add to Cart successful:', cartResponse.data.message);
      } catch (cartError) {
        console.log('❌ Add to Cart failed:', cartError.response?.data?.message || cartError.message);
      }
      
      // Step 3: Test adding to wishlist
      console.log('\n3️⃣ Testing Add to Wishlist...');
      try {
        const wishlistResponse = await axios.post(`${BASE_URL}/api/wishlist/add`, {
          itemId: '60f3b4b4b4b4b4b4b4b4b4b4' // Replace with actual item ID
        }, { headers });
        
        console.log('✅ Add to Wishlist successful:', wishlistResponse.data.message);
      } catch (wishlistError) {
        console.log('❌ Add to Wishlist failed:', wishlistError.response?.data?.message || wishlistError.message);
      }
      
    } else {
      console.log('❌ Apple Sign In failed:', authResponse.data.message);
    }
    */
    
    console.log('\n📝 To test with real data:');
    console.log('1. Get a Firebase ID token from your Apple Sign In');
    console.log('2. Replace mockFirebaseToken with the real token');
    console.log('3. Replace item IDs with real item IDs from your database');
    console.log('4. Uncomment the test code above');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Test endpoint availability
async function testEndpoints() {
  console.log('\n🔍 Testing Endpoint Availability...');
  
  const endpoints = [
    { method: 'POST', path: '/api/auth/login/firebase', needsAuth: false },
    { method: 'POST', path: '/api/cart/', needsAuth: true },
    { method: 'GET', path: '/api/cart/user', needsAuth: true },
    { method: 'POST', path: '/api/wishlist/add', needsAuth: true },
    { method: 'GET', path: '/api/wishlist/', needsAuth: true }
  ];
  
  for (const endpoint of endpoints) {
    try {
      const response = await axios({
        method: endpoint.method,
        url: `${BASE_URL}${endpoint.path}`,
        data: endpoint.method !== 'GET' ? {} : undefined,
        headers: endpoint.needsAuth ? { Authorization: 'Bearer test-token' } : {},
        validateStatus: () => true // Don't throw on any status
      });
      
      const status = response.status;
      const authStatus = endpoint.needsAuth && status === 401 ? '🔒 (Auth Required)' : '';
      
      console.log(`${endpoint.method} ${endpoint.path}: ${status} ${authStatus}`);
    } catch (error) {
      console.log(`${endpoint.method} ${endpoint.path}: ❌ Connection Error`);
    }
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Backend API Test Suite\n');
  await testEndpoints();
  await testAuthenticatedFlow();
  
  console.log('\n💡 Next Steps:');
  console.log('1. Update your frontend to store JWT tokens after Apple Sign In');
  console.log('2. Include Authorization header in all cart/wishlist API calls');
  console.log('3. Check the FRONTEND_INTEGRATION_GUIDE.md for detailed instructions');
}

runTests();
