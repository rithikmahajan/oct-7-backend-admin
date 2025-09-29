# 🚀 Quick Frontend Connection Guide

## ⚡ **Essential Steps to Connect**

### **Step 1: Server URLs**
```javascript
// Use LOCALHOST for testing on same machine
const API_BASE_URL = 'http://localhost:8080/api';

// Use IP ADDRESS for testing from other devices (if network allows)
// const API_BASE_URL = 'http://192.168.1.65:8080/api';
```

### **Step 2: Test Connection**
```bash
# Test if backend is responding
curl http://localhost:8080/api/auth/login/firebase \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"idToken":"test"}'

# Expected response: {"success":false,"message":"Firebase ID token required"...}
```

### **Step 3: Basic Auth Setup**
```javascript
// services/auth.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:8080/api';

export const loginWithFirebase = async (idToken) => {
  const response = await fetch(`${API_BASE_URL}/auth/login/firebase`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
  
  const data = await response.json();
  
  if (data.success) {
    await AsyncStorage.setItem('authToken', data.data.token);
  }
  
  return data;
};
```

### **Step 4: Cart Integration**
```javascript
// services/cart.js
const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
};

export const addToCart = async (itemId, size, sku, quantity = 1) => {
  const headers = await getAuthHeaders();
  
  const response = await fetch(`${API_BASE_URL}/cart/`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ itemId, size, sku, quantity }),
  });
  
  return response.json();
};
```

### **Step 5: Test Data**
```javascript
// Use these for testing (real data from database)
const TEST_DATA = {
  itemId: "68d5f7ba94c4a6d27c088ff8",
  size: "XS",
  sku: "TSHIRT-COTTON-XS-001"
};
```

---

## 🔧 **Troubleshooting**

### **Connection Issues**
```javascript
// Add timeout and error handling
const apiCall = async (url, options) => {
  try {
    const response = await fetch(url, {
      ...options,
      timeout: 10000, // 10 second timeout
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};
```

### **Network Issues**
1. **Use localhost first**: `http://localhost:8080/api`
2. **Check server is running**: Look for "Server is running on http://0.0.0.0:8080"
3. **Test with curl**: Before integrating in app

### **Authentication Flow**
1. Firebase Sign In → Get ID Token
2. Send ID Token to `/api/auth/login/firebase`
3. Store returned JWT token
4. Use JWT token for all API calls

---

## 📱 **Quick React Native Example**

```jsx
import { useState } from 'react';
import { Alert } from 'react-native';

const useAPI = () => {
  const [loading, setLoading] = useState(false);
  
  const callAPI = async (endpoint, method = 'GET', body = null) => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('authToken');
      
      const response = await fetch(`http://localhost:8080/api${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        ...(body && { body: JSON.stringify(body) }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'API Error');
      }
      
      return data;
    } catch (error) {
      Alert.alert('Error', error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };
  
  return { callAPI, loading };
};

// Usage
const { callAPI } = useAPI();

// Login
const loginResult = await callAPI('/auth/login/firebase', 'POST', { idToken });

// Add to cart
const cartResult = await callAPI('/cart/', 'POST', {
  itemId: "68d5f7ba94c4a6d27c088ff8",
  size: "XS",
  sku: "TSHIRT-COTTON-XS-001",
  quantity: 1
});
```

---

## ✅ **Backend Status**
- **Server**: ✅ Running on port 8080
- **Database**: ✅ Connected to MongoDB
- **Firebase**: ✅ Admin SDK initialized

## 🌐 **Available Endpoints**
- `POST /api/auth/login/firebase` - Firebase login
- `POST /api/cart/` - Add to cart
- `GET /api/cart/user` - Get cart
- `POST /api/wishlist/` - Add to wishlist
- `GET /api/items` - Get products

---

**Start with localhost connection first, then test IP connection once basic integration works!**
