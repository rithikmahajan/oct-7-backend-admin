# 🚀 Frontend Integration Guide - Yoraa Backend API

## 📋 Quick Setup Overview

**Backend Server URL:** `http://192.168.1.65:8080`  
**Status:** ✅ Running  
**Database:** ✅ Connected  
**Authentication:** Firebase + JWT  

---

## 🔧 Initial Setup

### 1. Base URL Configuration

Update your frontend environment configuration:

```javascript
// config/api.js or similar
const API_CONFIG = {
  // Use IP address for development (same network access)
  BASE_URL: 'http://192.168.1.65:8080/api',
  
  // Alternative localhost for same machine testing
  // BASE_URL: 'http://localhost:8080/api',
  
  TIMEOUT: 10000, // 10 seconds
};

export default API_CONFIG;
```

### 2. Required Dependencies

Make sure you have these installed:

```bash
npm install axios @react-native-async-storage/async-storage
# or
yarn add axios @react-native-async-storage/async-storage
```

---

## 🔐 Authentication Integration

### Firebase Authentication Setup

```javascript
// services/authService.js
import auth from '@react-native-firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_CONFIG from '../config/api';

class AuthService {
  // Apple Sign In with Firebase
  async signInWithApple() {
    try {
      // 1. Get Firebase ID Token after Apple Sign In
      const user = auth().currentUser;
      if (!user) throw new Error('No Firebase user found');
      
      const idToken = await user.getIdToken(true);
      
      // 2. Send to backend for JWT generation
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/login/firebase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          idToken: idToken,
          name: user.displayName,
          email: user.email,
        }),
      });
      
      const data = await response.json();
      
      if (data.success && data.data.token) {
        // 3. Store JWT token for API calls
        await AsyncStorage.setItem('authToken', data.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(data.data.user));
        return data.data;
      } else {
        throw new Error(data.message || 'Authentication failed');
      }
    } catch (error) {
      console.error('Apple Sign In Error:', error);
      throw error;
    }
  }
  
  // Get stored auth token
  async getAuthToken() {
    try {
      return await AsyncStorage.getItem('authToken');
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }
  
  // Logout
  async logout() {
    try {
      await AsyncStorage.multiRemove(['authToken', 'user']);
      await auth().signOut();
    } catch (error) {
      console.error('Logout error:', error);
    }
  }
}

export default new AuthService();
```

---

## 🛒 Cart API Integration

### Cart Service Setup

```javascript
// services/cartService.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_CONFIG from '../config/api';

class CartService {
  // Get auth headers
  async getHeaders() {
    const token = await AsyncStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }
  
  // Add item to cart
  async addToCart(itemId, size, sku, quantity = 1) {
    try {
      const headers = await this.getHeaders();
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/cart/`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          itemId,
          size,
          sku,
          quantity,
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('Add to cart error:', error);
      throw error;
    }
  }
  
  // Get user's cart
  async getCart() {
    try {
      const headers = await this.getHeaders();
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/cart/user`, {
        method: 'GET',
        headers,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('Get cart error:', error);
      throw error;
    }
  }
  
  // Update cart item
  async updateCartItem(cartItemId, quantity) {
    try {
      const headers = await this.getHeaders();
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/cart/${cartItemId}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ quantity }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('Update cart error:', error);
      throw error;
    }
  }
  
  // Remove item from cart
  async removeFromCart(cartItemId) {
    try {
      const headers = await this.getHeaders();
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/cart/${cartItemId}`, {
        method: 'DELETE',
        headers,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('Remove from cart error:', error);
      throw error;
    }
  }
  
  // Clear entire cart
  async clearCart() {
    try {
      const headers = await this.getHeaders();
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/cart/user/delete`, {
        method: 'DELETE',
        headers,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('Clear cart error:', error);
      throw error;
    }
  }
}

export default new CartService();
```

---

## 💝 Wishlist API Integration

```javascript
// services/wishlistService.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_CONFIG from '../config/api';

class WishlistService {
  async getHeaders() {
    const token = await AsyncStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }
  
  // Add to wishlist
  async addToWishlist(itemId) {
    try {
      const headers = await this.getHeaders();
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/wishlist/`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ itemId }),
      });
      
      return await response.json();
    } catch (error) {
      console.error('Add to wishlist error:', error);
      throw error;
    }
  }
  
  // Get user's wishlist
  async getWishlist() {
    try {
      const headers = await this.getHeaders();
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/wishlist/user`, {
        method: 'GET',
        headers,
      });
      
      return await response.json();
    } catch (error) {
      console.error('Get wishlist error:', error);
      throw error;
    }
  }
  
  // Remove from wishlist
  async removeFromWishlist(wishlistItemId) {
    try {
      const headers = await this.getHeaders();
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/wishlist/${wishlistItemId}`, {
        method: 'DELETE',
        headers,
      });
      
      return await response.json();
    } catch (error) {
      console.error('Remove from wishlist error:', error);
      throw error;
    }
  }
}

export default new WishlistService();
```

---

## 🛍️ Products API Integration

```javascript
// services/productService.js
import API_CONFIG from '../config/api';

class ProductService {
  // Get all products
  async getProducts(page = 1, limit = 20) {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/items?page=${page}&limit=${limit}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      
      return await response.json();
    } catch (error) {
      console.error('Get products error:', error);
      throw error;
    }
  }
  
  // Get product by ID
  async getProductById(productId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/items/${productId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      return await response.json();
    } catch (error) {
      console.error('Get product error:', error);
      throw error;
    }
  }
  
  // Get categories
  async getCategories() {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/categories`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      return await response.json();
    } catch (error) {
      console.error('Get categories error:', error);
      throw error;
    }
  }
}

export default new ProductService();
```

---

## 📱 React Native Component Examples

### Authentication Screen

```jsx
// screens/AuthScreen.js
import React, { useState } from 'react';
import { View, Button, Alert } from 'react-native';
import AuthService from '../services/authService';

const AuthScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  
  const handleAppleSignIn = async () => {
    try {
      setLoading(true);
      const result = await AuthService.signInWithApple();
      
      Alert.alert('Success', 'Signed in successfully!');
      navigation.navigate('Home');
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
      <Button
        title={loading ? 'Signing In...' : 'Sign In with Apple'}
        onPress={handleAppleSignIn}
        disabled={loading}
      />
    </View>
  );
};

export default AuthScreen;
```

### Product List with Cart Integration

```jsx
// components/ProductItem.js
import React, { useState } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import CartService from '../services/cartService';
import WishlistService from '../services/wishlistService';

const ProductItem = ({ product }) => {
  const [loading, setLoading] = useState(false);
  
  const handleAddToCart = async (size, sku) => {
    try {
      setLoading(true);
      await CartService.addToCart(product._id, size, sku, 1);
      Alert.alert('Success', 'Item added to cart!');
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddToWishlist = async () => {
    try {
      await WishlistService.addToWishlist(product._id);
      Alert.alert('Success', 'Item added to wishlist!');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };
  
  return (
    <View style={{ padding: 16, borderBottomWidth: 1 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{product.name}</Text>
      <Text>Price: ${product.regularPrice}</Text>
      
      {/* Size selection and add to cart */}
      {product.sizes.map((sizeOption) => (
        <Button
          key={sizeOption._id}
          title={`Add ${sizeOption.size} to Cart`}
          onPress={() => handleAddToCart(sizeOption.size, sizeOption.sku)}
          disabled={loading}
        />
      ))}
      
      <Button
        title="Add to Wishlist"
        onPress={handleAddToWishlist}
        disabled={loading}
      />
    </View>
  );
};

export default ProductItem;
```

---

## 🔍 API Endpoints Reference

### Authentication Endpoints
- `POST /api/auth/login/firebase` - Firebase login
- `POST /api/auth/apple-signin` - Apple Sign In (alias for Firebase login)
- `POST /api/auth/signup` - User signup
- `GET /api/auth/logout` - Logout

### Cart Endpoints
- `POST /api/cart/` - Add item to cart
- `GET /api/cart/user` - Get user's cart
- `PATCH /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove cart item
- `DELETE /api/cart/user/delete` - Clear entire cart

### Wishlist Endpoints
- `POST /api/wishlist/` - Add to wishlist
- `GET /api/wishlist/user` - Get user's wishlist
- `DELETE /api/wishlist/:id` - Remove from wishlist

### Product Endpoints
- `GET /api/items` - Get all products
- `GET /api/items/:id` - Get product by ID
- `GET /api/categories` - Get categories
- `GET /api/subcategories` - Get subcategories

### User Profile Endpoints
- `GET /api/user/profile` - Get user profile
- `PATCH /api/user/profile` - Update user profile
- `GET /api/address` - Get user addresses
- `POST /api/address` - Add new address

---

## 🐛 Error Handling

### Common Error Responses

```javascript
// Error handling utility
const handleApiError = (error, response) => {
  if (response) {
    switch (response.status) {
      case 400:
        return 'Bad request. Please check your input.';
      case 401:
        return 'Authentication required. Please login again.';
      case 403:
        return 'Access forbidden.';
      case 404:
        return 'Resource not found.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return 'An unexpected error occurred.';
    }
  }
  return error.message || 'Network error. Please check your connection.';
};
```

### Token Refresh Handler

```javascript
// services/apiService.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthService from './authService';

const apiCall = async (url, options = {}) => {
  try {
    const token = await AsyncStorage.getItem('authToken');
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
    });
    
    // Handle token expiration
    if (response.status === 401) {
      await AuthService.logout();
      // Navigate to login screen
      throw new Error('Session expired. Please login again.');
    }
    
    return response;
  } catch (error) {
    console.error('API call error:', error);
    throw error;
  }
};

export default apiCall;
```

---

## 🧪 Testing the Integration

### 1. Test Authentication
```javascript
// Test Apple Sign In flow
const testAuth = async () => {
  try {
    const result = await AuthService.signInWithApple();
    console.log('Auth success:', result);
  } catch (error) {
    console.error('Auth error:', error);
  }
};
```

### 2. Test Cart Operations
```javascript
// Test adding to cart
const testCart = async () => {
  try {
    // Replace with actual item ID, size, and SKU from your database
    const result = await CartService.addToCart(
      '68d5f7ba94c4a6d27c088ff8',
      'XS',
      'TSHIRT-COTTON-XS-001',
      1
    );
    console.log('Cart success:', result);
  } catch (error) {
    console.error('Cart error:', error);
  }
};
```

---

## ⚠️ Important Notes

### Network Configuration
- **Development:** Use `http://192.168.1.65:8080` (same network)
- **Production:** Replace with your production server URL
- **Local Testing:** Use `http://localhost:8080` if running on same machine

### Security Considerations
1. **HTTPS:** Use HTTPS in production
2. **Token Storage:** Tokens are stored in AsyncStorage (secure for development)
3. **Token Expiration:** JWT tokens expire in 30 days
4. **Error Messages:** Don't expose sensitive information in error messages

### Backend Requirements
- ✅ Server running on port 8080
- ✅ Firebase Admin SDK configured
- ✅ MongoDB connected
- ✅ CORS enabled for frontend requests

---

## 🆘 Troubleshooting

### Common Issues

1. **Network Connection Error**
   ```bash
   # Check if backend is running
   curl http://192.168.1.65:8080/api/auth/login/firebase
   ```

2. **Authentication Failed**
   - Ensure Firebase ID token is valid
   - Check if user exists in Firebase
   - Verify SECRET_KEY matches between frontend and backend

3. **Cart/Wishlist Errors**
   - Ensure user is authenticated
   - Check if item ID, size, and SKU exist in database
   - Verify JWT token is valid and not expired

4. **CORS Issues**
   - Backend should have CORS enabled
   - Check if request headers are correct

### Debug Mode
Enable debug logs in your services:

```javascript
const DEBUG = __DEV__; // React Native development mode

if (DEBUG) {
  console.log('API Request:', url, options);
  console.log('API Response:', response);
}
```

---

## 📞 Support

If you encounter any issues:
1. Check server logs: `tail -f server.log`
2. Verify network connectivity
3. Test with Postman/curl first
4. Check database connections

**Backend Server Status:** ✅ Running on `http://192.168.1.65:8080`

---

*Last Updated: September 30, 2025*
