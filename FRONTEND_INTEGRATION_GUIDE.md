# Frontend Integration Guide for Apple Sign In + Cart/Wishlist

## Issue Analysis
Your Apple Sign In is working (✅ Successfully authenticated with Yoraa backend), but cart/wishlist requests show "Login Required" because the frontend isn't sending the JWT token with API requests.

## Required Frontend Changes

### 1. Update Apple Sign In Service (appleAuthService.js)

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

const authenticateWithBackend = async (firebaseUser, idToken) => {
  try {
    console.log('🔄 Authenticating with Yoraa backend...');
    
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
      console.log('✅ Backend authentication successful');
      
      // CRITICAL: Store the JWT token for future API calls
      await AsyncStorage.setItem('userToken', data.data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data.data.user));
      
      console.log('✅ Token stored successfully');
      return data.data;
    } else {
      throw new Error(data.message || 'Backend authentication failed');
    }
  } catch (error) {
    console.error('❌ Backend authentication failed:', error);
    throw error;
  }
};
```

### 2. Update API Service (apiService.js)

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Get stored token for authenticated requests
const getAuthToken = async () => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    return token;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

// Updated API service with automatic token inclusion
export const apiService = {
  async request(method, endpoint, data = null) {
    try {
      const token = await getAuthToken();
      
      const headers = {
        'Content-Type': 'application/json',
      };
      
      // Add Authorization header if token exists
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const config = {
        method: method,
        headers: headers,
      };
      
      if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        config.body = JSON.stringify(data);
      }
      
      console.log('API Request:', { method, url: `${API_BASE_URL}${endpoint}`, data, hasToken: !!token });
      
      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
      const responseData = await response.json();
      
      console.log('API Response:', { status: response.status, url: endpoint, data: responseData });
      
      // Handle token expiration
      if (response.status === 401 && responseData.message?.includes('Token')) {
        console.log('🔄 Token expired, clearing storage');
        await AsyncStorage.multiRemove(['userToken', 'userData']);
        // You might want to redirect to login screen here
      }
      
      return responseData;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Convenience methods
  get(endpoint) { return this.request('GET', endpoint); },
  post(endpoint, data) { return this.request('POST', endpoint, data); },
  put(endpoint, data) { return this.request('PUT', endpoint, data); },
  patch(endpoint, data) { return this.request('PATCH', endpoint, data); },
  delete(endpoint) { return this.request('DELETE', endpoint); }
};
```

### 3. Update Cart Service

```javascript
// Example cart service using the updated apiService
export const CartService = {
  async addToCart(itemId, size, sku, quantity = 1) {
    try {
      console.log('🛒 Adding item to cart:', { itemId, size, sku, quantity });
      
      const response = await apiService.post('/api/cart/', {
        itemId,
        size,
        sku,
        quantity
      });
      
      if (response.success) {
        console.log('✅ Item added to cart successfully');
        return response;
      } else {
        throw new Error(response.message || 'Failed to add item to cart');
      }
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      throw error;
    }
  },

  async getCart() {
    try {
      const response = await apiService.get('/api/cart/user');
      return response;
    } catch (error) {
      console.error('❌ Error fetching cart:', error);
      throw error;
    }
  }
};
```

### 4. Update Wishlist Service

```javascript
// Example wishlist service using the updated apiService
export const WishlistService = {
  async addToWishlist(itemId) {
    try {
      console.log('❤️ Adding item to wishlist:', itemId);
      
      const response = await apiService.post('/api/wishlist/add', {
        itemId
      });
      
      if (response.success) {
        console.log('✅ Item added to wishlist successfully');
        return response;
      } else {
        throw new Error(response.message || 'Failed to add item to wishlist');
      }
    } catch (error) {
      console.error('❌ Error adding to wishlist:', error);
      throw error;
    }
  },

  async getWishlist() {
    try {
      const response = await apiService.get('/api/wishlist/');
      return response;
    } catch (error) {
      console.error('❌ Error fetching wishlist:', error);
      throw error;
    }
  },

  async removeFromWishlist(itemId) {
    try {
      const response = await apiService.delete(`/api/wishlist/remove/${itemId}`);
      return response;
    } catch (error) {
      console.error('❌ Error removing from wishlist:', error);
      throw error;
    }
  }
};
```

### 5. Check Authentication Status

```javascript
// Utility to check if user is authenticated
export const AuthUtils = {
  async isAuthenticated() {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userData = await AsyncStorage.getItem('userData');
      
      return !!(token && userData);
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  },

  async getUserData() {
    try {
      const userData = await AsyncStorage.getItem('userData');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  },

  async logout() {
    try {
      await AsyncStorage.multiRemove(['userToken', 'userData']);
      console.log('✅ User logged out successfully');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }
};
```

## Quick Fix Check

1. **Verify token is stored** after Apple Sign In:
```javascript
// Add this after successful Apple Sign In
const token = await AsyncStorage.getItem('userToken');
console.log('Stored token:', token ? 'EXISTS' : 'MISSING');
```

2. **Verify token is sent** with cart/wishlist requests:
```javascript
// Check your API calls include Authorization header
console.log('Request headers:', headers);
```

3. **Test with Postman**:
   - POST `/api/auth/login/firebase` with your Firebase ID token
   - Copy the returned JWT token
   - Use it in Authorization header: `Bearer <your-jwt-token>`
   - Test cart: POST `/api/cart/` with token
   - Test wishlist: POST `/api/wishlist/add` with token

## Backend Endpoints Summary

✅ **Authentication**: `POST /api/auth/login/firebase`
✅ **Cart**: `POST /api/cart/` (requires Authorization header)
✅ **Wishlist**: `POST /api/wishlist/add` (requires Authorization header)

The "Login Required" dialogs should disappear once you implement proper token storage and transmission in your frontend.
