const axios = require('axios');

// Test data for Apple Sign In
const testAppleSignIn = async () => {
  try {
    console.log('Testing Apple Sign In endpoint...');
    
    // Note: This is a mock test - in real scenario, you'd need a valid Firebase ID token
    const mockData = {
      idToken: 'mock-firebase-id-token' // This would be the actual Firebase ID token from Apple Sign In
    };
    
    const response = await axios.post('http://localhost:8080/api/auth/login/firebase', mockData);
    
    console.log('✅ Success Response:', response.data);
  } catch (error) {
    if (error.response) {
      console.log('❌ Error Response:', error.response.data);
      console.log('Status:', error.response.status);
    } else {
      console.log('❌ Network Error:', error.message);
    }
  }
};

// Test the endpoint
testAppleSignIn();

console.log(`
📋 To test with actual Apple Sign In:

1. Update your frontend to call: POST /api/auth/login/firebase
2. Send the Firebase ID token in the request body:
   {
     "idToken": "actual-firebase-id-token-from-apple-signin"
   }

3. The endpoint will:
   - ✅ Create a new user if they don't exist
   - ✅ Login existing users
   - ✅ Return JWT token and user data
   - ✅ Handle both new and returning users

4. Alternative endpoint: POST /api/auth/apple-signin (same functionality)
`);
