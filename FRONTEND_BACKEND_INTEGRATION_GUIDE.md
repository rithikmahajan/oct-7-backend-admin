# 🚀 Frontend-Backend Integration Guide

## 📖 Overview
This guide provides all the necessary information for connecting your React Native frontend to the Yoraa backend API. The backend is fully configured and ready for integration.

## 🌐 Server Configuration

### **Backend Server Details**
- **Server URL**: `http://192.168.1.65:8080`
- **API Base URL**: `http://192.168.1.65:8080/api`
- **Status**: ✅ Running and accessible
- **Database**: ✅ MongoDB connected
- **CORS**: ✅ Configured for frontend access

### **Frontend Access**
- **Your Frontend IP**: `192.168.1.7:5001`
- **Allowed Origins**: Pre-configured in CORS settings
- **Network Access**: ✅ Full access enabled

## 🔗 Quick Connection Test

Test backend connectivity from your frontend environment:

```bash
# Test basic connectivity
curl http://192.168.1.65:8080/api/health

# Expected response:
{
  "data": {
    "status": "healthy",
    "timestamp": "2025-09-30T...",
    "uptime": "..."
  },
  "message": "Server is healthy",
  "success": true,
  "statusCode": 200
}
```

## 🔐 Authentication Flow

### **Apple Sign In Integration**

#### 1. **Register New User**
```javascript
// POST /api/auth/register/firebase
const registerUser = async (firebaseIdToken) => {
  const response = await fetch('http://192.168.1.65:8080/api/auth/register/firebase', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      idToken: firebaseIdToken,
      // Optional additional fields
      phNo: userPhoneNumber,
      email: userEmail
    })
  });
  
  const data = await response.json();
  return data; // Contains JWT token and user data
};
```

#### 2. **Login Existing User**
```javascript
// POST /api/auth/login/firebase
const loginUser = async (firebaseIdToken) => {
  const response = await fetch('http://192.168.1.65:8080/api/auth/login/firebase', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      idToken: firebaseIdToken
    })
  });
  
  const data = await response.json();
  return data; // Contains JWT token and user data
};
```

#### 3. **Refresh JWT Token**
```javascript
// POST /api/auth/refresh-token
const refreshToken = async (currentJwtToken) => {
  const response = await fetch('http://192.168.1.65:8080/api/auth/refresh-token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${currentJwtToken}`
    }
  });
  
  const data = await response.json();
  return data; // Contains new JWT token
};
```

### **Authentication Headers**
For all authenticated requests, include the JWT token:

```javascript
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${jwtToken}`
};
```

## 🛍️ Product API Endpoints

### **Get All Products**
```javascript
// GET /api/products (alias for /api/items)
const getProducts = async () => {
  const response = await fetch('http://192.168.1.65:8080/api/products');
  return await response.json();
};

// Alternative endpoint (same data)
// GET /api/items
```

### **Get Product by ID**
```javascript
// GET /api/items/:id
const getProductById = async (productId) => {
  const response = await fetch(`http://192.168.1.65:8080/api/items/${productId}`);
  return await response.json();
};
```

### **Get Products by Category**
```javascript
// GET /api/items/category/:categoryId
const getProductsByCategory = async (categoryId) => {
  const response = await fetch(`http://192.168.1.65:8080/api/items/category/${categoryId}`);
  return await response.json();
};
```

## 🛒 Cart Management

### **Add Item to Cart**
```javascript
// POST /api/cart/add
const addToCart = async (jwtToken, itemData) => {
  const response = await fetch('http://192.168.1.65:8080/api/cart/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${jwtToken}`
    },
    body: JSON.stringify({
      itemId: itemData.itemId,
      size: itemData.size,        // Required
      quantity: itemData.quantity || 1,
      color: itemData.color       // Optional
    })
  });
  
  return await response.json();
};
```

### **Get User Cart**
```javascript
// GET /api/cart
const getCart = async (jwtToken) => {
  const response = await fetch('http://192.168.1.65:8080/api/cart', {
    headers: {
      'Authorization': `Bearer ${jwtToken}`
    }
  });
  
  return await response.json();
};
```

### **Update Cart Item**
```javascript
// PUT /api/cart/update
const updateCartItem = async (jwtToken, updateData) => {
  const response = await fetch('http://192.168.1.65:8080/api/cart/update', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${jwtToken}`
    },
    body: JSON.stringify({
      itemId: updateData.itemId,
      size: updateData.size,
      quantity: updateData.newQuantity
    })
  });
  
  return await response.json();
};
```

### **Remove Item from Cart**
```javascript
// DELETE /api/cart/remove
const removeFromCart = async (jwtToken, itemId, size) => {
  const response = await fetch('http://192.168.1.65:8080/api/cart/remove', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${jwtToken}`
    },
    body: JSON.stringify({
      itemId: itemId,
      size: size
    })
  });
  
  return await response.json();
};
```

## ❤️ Wishlist Management

### **Get User Wishlist**
```javascript
// GET /api/wishlist
const getWishlist = async (jwtToken) => {
  const response = await fetch('http://192.168.1.65:8080/api/wishlist', {
    headers: {
      'Authorization': `Bearer ${jwtToken}`
    }
  });
  
  return await response.json();
};
```

### **Add Item to Wishlist**
```javascript
// POST /api/wishlist/add
const addToWishlist = async (jwtToken, itemId) => {
  const response = await fetch('http://192.168.1.65:8080/api/wishlist/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${jwtToken}`
    },
    body: JSON.stringify({
      itemId: itemId
    })
  });
  
  return await response.json();
};
```

### **Remove Item from Wishlist**
```javascript
// DELETE /api/wishlist/remove
const removeFromWishlist = async (jwtToken, itemId) => {
  const response = await fetch('http://192.168.1.65:8080/api/wishlist/remove', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${jwtToken}`
    },
    body: JSON.stringify({
      itemId: itemId
    })
  });
  
  return await response.json();
};
```

## 📊 Categories & Filters

### **Get All Categories**
```javascript
// GET /api/categories
const getCategories = async () => {
  const response = await fetch('http://192.168.1.65:8080/api/categories');
  return await response.json();
};
```

### **Get Category by ID**
```javascript
// GET /api/categories/:id
const getCategoryById = async (categoryId) => {
  const response = await fetch(`http://192.168.1.65:8080/api/categories/${categoryId}`);
  return await response.json();
};
```

## 🔍 Search & Filtering

### **Search Products**
```javascript
// GET /api/items/search?query=searchTerm
const searchProducts = async (searchQuery) => {
  const response = await fetch(`http://192.168.1.65:8080/api/items/search?query=${encodeURIComponent(searchQuery)}`);
  return await response.json();
};
```

### **Filter Products**
```javascript
// GET /api/items/filter?category=...&minPrice=...&maxPrice=...
const filterProducts = async (filters) => {
  const queryParams = new URLSearchParams(filters);
  const response = await fetch(`http://192.168.1.65:8080/api/items/filter?${queryParams}`);
  return await response.json();
};
```

## 📋 Orders

### **Get User Orders**
```javascript
// GET /api/orders
const getUserOrders = async (jwtToken) => {
  const response = await fetch('http://192.168.1.65:8080/api/orders', {
    headers: {
      'Authorization': `Bearer ${jwtToken}`
    }
  });
  
  return await response.json();
};
```

### **Create New Order**
```javascript
// POST /api/orders/create
const createOrder = async (jwtToken, orderData) => {
  const response = await fetch('http://192.168.1.65:8080/api/orders/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${jwtToken}`
    },
    body: JSON.stringify(orderData)
  });
  
  return await response.json();
};
```

## 👤 User Profile

### **Get User Profile**
```javascript
// GET /api/user/profile
const getUserProfile = async (jwtToken) => {
  const response = await fetch('http://192.168.1.65:8080/api/user/profile', {
    headers: {
      'Authorization': `Bearer ${jwtToken}`
    }
  });
  
  return await response.json();
};
```

### **Update User Profile**
```javascript
// PUT /api/user/profile
const updateUserProfile = async (jwtToken, profileData) => {
  const response = await fetch('http://192.168.1.65:8080/api/user/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${jwtToken}`
    },
    body: JSON.stringify(profileData)
  });
  
  return await response.json();
};
```

## 🏠 Address Management

### **Get User Addresses**
```javascript
// GET /api/addresses
const getAddresses = async (jwtToken) => {
  const response = await fetch('http://192.168.1.65:8080/api/addresses', {
    headers: {
      'Authorization': `Bearer ${jwtToken}`
    }
  });
  
  return await response.json();
};
```

### **Add New Address**
```javascript
// POST /api/addresses/add
const addAddress = async (jwtToken, addressData) => {
  const response = await fetch('http://192.168.1.65:8080/api/addresses/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${jwtToken}`
    },
    body: JSON.stringify(addressData)
  });
  
  return await response.json();
};
```

## 🎨 Banners & Promotions

### **Get Banners**
```javascript
// GET /api/banners
const getBanners = async () => {
  const response = await fetch('http://192.168.1.65:8080/api/banners');
  return await response.json();
};
```

## 🔧 System Health

### **Check Backend Health**
```javascript
// GET /api/health
const checkHealth = async () => {
  const response = await fetch('http://192.168.1.65:8080/api/health');
  return await response.json();
};

// GET /api/status
const getStatus = async () => {
  const response = await fetch('http://192.168.1.65:8080/api/status');
  return await response.json();
};
```

## 📱 React Native Integration Example

### **Complete API Service Class**

```javascript
// apiService.js
class ApiService {
  constructor() {
    this.baseURL = 'http://192.168.1.65:8080/api';
    this.token = null;
  }

  setToken(token) {
    this.token = token;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (this.token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }
      
      return data;
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }

  // Authentication
  async registerWithFirebase(idToken, userData = {}) {
    return this.request('/auth/register/firebase', {
      method: 'POST',
      body: JSON.stringify({ idToken, ...userData }),
    });
  }

  async loginWithFirebase(idToken) {
    return this.request('/auth/login/firebase', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  }

  async refreshToken() {
    return this.request('/auth/refresh-token', {
      method: 'POST',
    });
  }

  // Products
  async getProducts() {
    return this.request('/products');
  }

  async getProductById(id) {
    return this.request(`/items/${id}`);
  }

  // Cart
  async getCart() {
    return this.request('/cart');
  }

  async addToCart(itemData) {
    return this.request('/cart/add', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  }

  async updateCartItem(updateData) {
    return this.request('/cart/update', {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async removeFromCart(itemId, size) {
    return this.request('/cart/remove', {
      method: 'DELETE',
      body: JSON.stringify({ itemId, size }),
    });
  }

  // Wishlist
  async getWishlist() {
    return this.request('/wishlist');
  }

  async addToWishlist(itemId) {
    return this.request('/wishlist/add', {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    });
  }

  async removeFromWishlist(itemId) {
    return this.request('/wishlist/remove', {
      method: 'DELETE',
      body: JSON.stringify({ itemId }),
    });
  }

  // Health Check
  async checkHealth() {
    return this.request('/health');
  }
}

export default new ApiService();
```

### **Usage in React Native Component**

```javascript
import React, { useEffect, useState } from 'react';
import { View, Text, Button } from 'react-native';
import apiService from './apiService';

const App = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.getProducts();
      if (response.success) {
        setProducts(response.data);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (firebaseIdToken) => {
    try {
      const response = await apiService.loginWithFirebase(firebaseIdToken);
      if (response.success) {
        apiService.setToken(response.data.token);
        // Handle successful login
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <View>
      <Text>Yoraa App</Text>
      {isLoading ? (
        <Text>Loading...</Text>
      ) : (
        <Text>Products loaded: {products.length}</Text>
      )}
    </View>
  );
};

export default App;
```

## ⚠️ Important Notes

### **Error Handling**
All API responses follow this format:
```javascript
{
  "data": {...},           // Response data
  "message": "...",        // Success/error message
  "success": true/false,   // Operation status
  "statusCode": 200        // HTTP status code
}
```

### **Authentication Requirements**
- JWT tokens expire after 24 hours
- Use refresh token endpoint to get new tokens
- Include `Authorization: Bearer <token>` header for protected routes

### **Size Validation**
- Cart operations require valid size selection
- Available sizes are defined in product data
- Size is mandatory for adding items to cart

### **Network Configuration**
- Backend IP: `192.168.1.65:8080`
- Frontend IP: `192.168.1.7:5001`
- CORS is pre-configured for your frontend

## 🚀 Getting Started Checklist

- [ ] Test backend connectivity with health endpoint
- [ ] Implement Firebase Apple Sign In in frontend
- [ ] Set up JWT token storage and management
- [ ] Integrate product listing and details
- [ ] Implement cart functionality
- [ ] Add wishlist features
- [ ] Test all API endpoints
- [ ] Handle error scenarios
- [ ] Implement token refresh logic

## 📞 Support

If you encounter any issues:
1. Check the backend server is running: `http://192.168.1.65:8080/api/health`
2. Verify CORS configuration allows your frontend IP
3. Ensure JWT tokens are properly included in requests
4. Check network connectivity between frontend and backend

---

**Backend Status**: ✅ Ready for Integration  
**All Endpoints**: ✅ Tested and Working  
**CORS**: ✅ Configured for Frontend  
**Documentation**: ✅ Complete

Happy coding! 🎉
