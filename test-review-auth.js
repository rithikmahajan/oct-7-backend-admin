const jwt = require('jsonwebtoken');
require('dotenv').config();

// Test user data - using a real user from the database
const testUser = {
  _id: '68cd71f3f31eb5d72a6c8e25', // Real admin user from database
  email: 'admin@yoraa.com',
  name: 'Admin User',
  phNo: '7006114695',
  isAdmin: true,
  isVerified: true
};

// Generate JWT token using the same secret as the server
const token = jwt.sign(testUser, process.env.SECRET_KEY, { expiresIn: '1h' });

console.log('🔑 Generated Test JWT Token:');
console.log(token);
console.log('\n👤 Test User Data:');
console.log(JSON.stringify(testUser, null, 2));

// Test the review submission endpoint
async function testReviewSubmission() {
  const testReviewData = {
    rating: 4,
    comment: "Great product! Really satisfied with the quality.",
    title: "Excellent quality",
    size: 3,
    comfort: 4,
    durability: 5,
    detailedRatingsSubmitted: true
  };

  console.log('\n🧪 Testing Review Submission...');
  console.log('📝 Review Data:', JSON.stringify(testReviewData, null, 2));

  try {
    const response = await fetch('http://localhost:8001/api/products/68da56fc0561b958f6694e31/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(testReviewData)
    });

    const result = await response.json();
    
    console.log('\n📊 Response Status:', response.status);
    console.log('📋 Response Data:', JSON.stringify(result, null, 2));

    if (response.ok) {
      console.log('\n✅ Review submission SUCCESSFUL!');
    } else {
      console.log('\n❌ Review submission FAILED!');
      console.log('Error:', result.message);
    }

  } catch (error) {
    console.error('\n🚨 Network Error:', error.message);
  }
}

// Test authentication endpoint first
async function testAuthentication() {
  console.log('\n🔐 Testing Authentication Token...');
  
  try {
    const response = await fetch('http://localhost:8001/api/profile', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();
    
    console.log('📊 Auth Test Status:', response.status);
    console.log('📋 Auth Test Response:', JSON.stringify(result, null, 2));

    if (response.status === 200) {
      console.log('✅ Authentication token is VALID');
      return true;
    } else {
      console.log('❌ Authentication token is INVALID');
      return false;
    }

  } catch (error) {
    console.error('🚨 Auth Test Error:', error.message);
    return false;
  }
}

// Run the tests
async function runTests() {
  console.log('🎯 Starting Review Authentication Tests');
  console.log('=' .repeat(50));
  
  const authValid = await testAuthentication();
  
  if (authValid) {
    await testReviewSubmission();
  } else {
    console.log('\n⚠️ Skipping review test due to invalid authentication');
  }
  
  console.log('\n' + '=' .repeat(50));
  console.log('🏁 Tests Complete');
}

// Export for use in other scripts
module.exports = { token, testUser };

// Run if called directly
if (require.main === module) {
  runTests().catch(console.error);
}
