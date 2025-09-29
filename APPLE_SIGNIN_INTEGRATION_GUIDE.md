# Apple Sign In Backend Integration Guide

## Overview
The backend has been updated to properly handle Apple Sign In with automatic user creation and login. The endpoint now handles both new and existing users seamlessly.

## API Endpoint
**POST** `/api/auth/login/firebase`

Alternative endpoint: **POST** `/api/auth/apple-signin` (same functionality)

## Request Format
```json
{
  "idToken": "firebase-id-token-from-apple-signin"
}
```

## Response Format
```json
{
  "data": {
    "token": "jwt-token-for-authentication",
    "user": {
      "id": "mongodb-user-id",
      "firebaseUid": "firebase-user-id",
      "email": "user@example.com",
      "name": "User Name",
      "phNo": "1234567890",
      "isVerified": true,
      "isEmailVerified": true,
      "isPhoneVerified": false,
      "isProfile": false
    },
    "isNewUser": false
  },
  "message": "Firebase authentication successful",
  "success": true,
  "statusCode": 200
}
```

## Frontend Integration Steps

### 1. Update Your Apple Sign In Service
Replace your current backend authentication call with:

```javascript
// In your appleAuthService.js or similar file
const authenticateWithBackend = async (firebaseUser) => {
  try {
    const idToken = await firebaseUser.getIdToken();
    
    const response = await fetch(`${API_BASE_URL}/api/auth/login/firebase`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        idToken: idToken
      })
    });

    const data = await response.json();
    
    if (data.success) {
      // Store the token and user data
      await AsyncStorage.setItem('userToken', data.data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data.data.user));
      
      return {
        token: data.data.token,
        user: data.data.user,
        isNewUser: data.data.isNewUser
      };
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Backend authentication failed:', error);
    throw error;
  }
};
```

### 2. Update Your Login Flow
```javascript
// After successful Apple Sign In with Firebase
try {
  const firebaseResult = await auth().signInWithCredential(appleCredential);
  const firebaseUser = firebaseResult.user;
  
  console.log('Apple Sign In successful:', firebaseUser.uid);
  
  // Authenticate with your backend
  const backendResult = await authenticateWithBackend(firebaseUser);
  
  console.log('Backend authentication successful:', backendResult);
  
  // Navigate based on user status
  if (backendResult.isNewUser) {
    // New user - maybe show onboarding or profile completion
    navigation.navigate('ProfileSetup');
  } else {
    // Existing user - go to main app
    navigation.navigate('HomeScreen');
  }
  
} catch (error) {
  console.error('Apple Sign In failed:', error);
  // Handle error appropriately
}
```

### 3. Store and Use the JWT Token
```javascript
// For all authenticated API calls, include the token
const makeAuthenticatedRequest = async (endpoint, method = 'GET', data = null) => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    
    if (!token) {
      throw new Error('No authentication token found');
    }
    
    const config = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`, // or however your middleware expects it
      },
    };
    
    if (data) {
      config.body = JSON.stringify(data);
    }
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    return await response.json();
    
  } catch (error) {
    console.error('Authenticated request failed:', error);
    throw error;
  }
};

// Example usage for cart/wishlist operations
const addToCart = async (itemId, size, quantity) => {
  return await makeAuthenticatedRequest('/api/cart/add', 'POST', {
    itemId,
    size,
    quantity
  });
};

const addToWishlist = async (itemId) => {
  return await makeAuthenticatedRequest('/api/wishlist/add', 'POST', {
    itemId
  });
};
```

## What the Backend Now Does

### ✅ For New Users
1. Verifies the Firebase ID token
2. Creates a new user in MongoDB with:
   - Firebase UID
   - Email (if available)
   - Name (if available)
   - Verified status = true
   - Auth provider = 'apple'
3. Creates a user profile
4. Generates JWT token
5. Returns user data and token

### ✅ For Existing Users
1. Verifies the Firebase ID token
2. Finds existing user by Firebase UID
3. Updates user info if needed (email, name)
4. Updates last login time
5. Generates new JWT token
6. Returns user data and token

### ✅ Error Handling
- Invalid Firebase token → 400 error
- Database errors → 400 error with message
- All responses follow your API response format

## Testing
1. Start your backend server
2. Use the provided Postman collection to test
3. Or use the test script: `node test-apple-signin.js`

## Security Notes
- Firebase ID tokens are verified server-side
- JWT tokens expire in 30 days (configurable)
- User data is properly sanitized before sending
- Firebase UID is indexed for fast lookups

## Troubleshooting

### "User not found" error
- This should no longer occur with the updated endpoint
- The endpoint now creates users automatically

### "Login Required" for cart/wishlist
- Ensure you're storing and sending the JWT token with requests
- Check that your auth middleware is properly configured
- Verify token format matches what your middleware expects

### Token issues
- Check JWT_SECRET or SECRET_KEY in your environment variables
- Ensure token is being stored in AsyncStorage correctly
- Verify token is being sent in the correct header format
