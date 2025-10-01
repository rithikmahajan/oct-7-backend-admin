# 🔗 FRONTEND BACKEND CONNECTION GUIDE

**Backend Status**: ✅ **LIVE ON http://localhost:8080**  
**Date**: October 1, 2025  
**Purpose**: Complete Frontend Integration Guide

---

## 🚀 **QUICK START - CONNECT IN 5 MINUTES**

### **Step 1: Update Your Base URL**
```javascript
// Replace your current API base URL with:
const API_BASE_URL = 'http://localhost:8080';

// Example in your config file
const config = {
  apiBaseUrl: 'http://localhost:8080',
  // ... other config
};
```

### **Step 2: Test Connection**
```javascript
// Quick connection test
fetch('http://localhost:8080/')
  .then(response => response.json())
  .then(data => console.log('✅ Backend Connected:', data))
  .catch(error => console.error('❌ Connection Failed:', error));
```

### **Step 3: Update Authentication**
```javascript
// Update your auth service
const authService = {
  baseUrl: 'http://localhost:8080',
  
  async login(firebaseIdToken) {
    const response = await fetch(`${this.baseUrl}/api/auth/login/firebase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: firebaseIdToken })
    });
    return response.json();
  }
};
```

---

## 📱 **COMPLETE API SERVICE CLASS**

```javascript
class YoraaApiService {
  constructor() {
    this.baseURL = 'http://localhost:8080';
    this.guestSessionKey = 'yoraaGuestSession';
  }

  // ===================
  // UTILITY METHODS
  // ===================
  
  generateSessionId() {
    return `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getGuestSessionId() {
    let sessionId = localStorage.getItem(this.guestSessionKey);
    if (!sessionId) {
      sessionId = this.generateSessionId();
      localStorage.setItem(this.guestSessionKey, sessionId);
    }
    return sessionId;
  }

  getAuthHeaders(requireAuth = false) {
    const headers = { 'Content-Type': 'application/json' };
    
    const token = localStorage.getItem('authToken');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else if (requireAuth) {
      throw new Error('Authentication required');
    }
    
    return headers;
  }

  isAuthenticated() {
    return !!localStorage.getItem('authToken');
  }

  // ===================
  // AUTHENTICATION APIS
  // ===================
  
  async loginWithFirebase(firebaseIdToken) {
    try {
      const response = await fetch(`${this.baseURL}/api/auth/login/firebase`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: firebaseIdToken })
      });

      const result = await response.json();
      
      if (result.success && result.token) {
        localStorage.setItem('authToken', result.token);
        // Transfer guest data after successful login
        await this.transferGuestData();
      }
      
      return result;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem(this.guestSessionKey);
  }

  // ===================
  // CART APIS
  // ===================
  
  async addToCart(itemData) {
    try {
      const isAuth = this.isAuthenticated();
      const payload = isAuth ? itemData : {
        ...itemData,
        sessionId: this.getGuestSessionId()
      };

      const response = await fetch(`${this.baseURL}/api/cart/`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      return await response.json();
    } catch (error) {
      console.error('Add to cart failed:', error);
      throw error;
    }
  }

  async getCart() {
    try {
      const isAuth = this.isAuthenticated();
      const url = isAuth 
        ? `${this.baseURL}/api/cart/user`
        : `${this.baseURL}/api/cart/user?sessionId=${this.getGuestSessionId()}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      return await response.json();
    } catch (error) {
      console.error('Get cart failed:', error);
      throw error;
    }
  }

  async updateCartItem(cartItemId, updateData) {
    try {
      const response = await fetch(`${this.baseURL}/api/cart/${cartItemId}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(updateData)
      });

      return await response.json();
    } catch (error) {
      console.error('Update cart item failed:', error);
      throw error;
    }
  }

  async removeFromCart(cartItemId) {
    try {
      const response = await fetch(`${this.baseURL}/api/cart/${cartItemId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      });

      return await response.json();
    } catch (error) {
      console.error('Remove from cart failed:', error);
      throw error;
    }
  }

  async clearCart() {
    try {
      const response = await fetch(`${this.baseURL}/api/cart/clear`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      });

      return await response.json();
    } catch (error) {
      console.error('Clear cart failed:', error);
      throw error;
    }
  }

  // ===================
  // WISHLIST APIS
  // ===================
  
  async addToWishlist(itemId) {
    try {
      const isAuth = this.isAuthenticated();
      const payload = isAuth ? { itemId } : {
        itemId,
        sessionId: this.getGuestSessionId()
      };

      const response = await fetch(`${this.baseURL}/api/wishlist/add`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      return await response.json();
    } catch (error) {
      console.error('Add to wishlist failed:', error);
      throw error;
    }
  }

  async getWishlist(page = 1, limit = 10) {
    try {
      const isAuth = this.isAuthenticated();
      const sessionParam = isAuth ? '' : `&sessionId=${this.getGuestSessionId()}`;
      
      const response = await fetch(`${this.baseURL}/api/wishlist/?page=${page}&limit=${limit}${sessionParam}`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      return await response.json();
    } catch (error) {
      console.error('Get wishlist failed:', error);
      throw error;
    }
  }

  async removeFromWishlist(wishlistItemId) {
    try {
      const response = await fetch(`${this.baseURL}/api/wishlist/remove/${wishlistItemId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      });

      return await response.json();
    } catch (error) {
      console.error('Remove from wishlist failed:', error);
      throw error;
    }
  }

  // ===================
  // GUEST DATA TRANSFER
  // ===================
  
  async transferGuestData() {
    const sessionId = localStorage.getItem(this.guestSessionKey);
    if (!sessionId || !this.isAuthenticated()) return;

    try {
      // Transfer cart
      await fetch(`${this.baseURL}/api/cart/transfer`, {
        method: 'POST',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify({ sessionId })
      });

      // Transfer wishlist
      await fetch(`${this.baseURL}/api/wishlist/transfer`, {
        method: 'POST',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify({ sessionId })
      });

      // Clear guest session
      localStorage.removeItem(this.guestSessionKey);
    } catch (error) {
      console.error('Transfer guest data failed:', error);
    }
  }

  // ===================
  // PRODUCT APIS
  // ===================
  
  async getProducts(filters = {}) {
    try {
      const queryString = new URLSearchParams(filters).toString();
      const response = await fetch(`${this.baseURL}/api/items${queryString ? `?${queryString}` : ''}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      return await response.json();
    } catch (error) {
      console.error('Get products failed:', error);
      throw error;
    }
  }

  async getProductById(productId) {
    try {
      const response = await fetch(`${this.baseURL}/api/items/${productId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      return await response.json();
    } catch (error) {
      console.error('Get product by ID failed:', error);
      throw error;
    }
  }

  // ===================
  // ORDER APIS
  // ===================
  
  async createOrder(orderData) {
    try {
      const response = await fetch(`${this.baseURL}/api/payment/create-order`, {
        method: 'POST',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify(orderData)
      });

      const result = await response.json();
      
      // Handle checkout validation errors
      if (!result.success) {
        if (result.requireAuth) {
          throw new Error('AUTHENTICATION_REQUIRED');
        } else if (result.requiresUserInfo) {
          throw new Error('USER_INFO_REQUIRED');
        }
      }
      
      return result;
    } catch (error) {
      console.error('Create order failed:', error);
      throw error;
    }
  }

  async getOrders() {
    try {
      const response = await fetch(`${this.baseURL}/api/orders/user`, {
        method: 'GET',
        headers: this.getAuthHeaders(true)
      });

      return await response.json();
    } catch (error) {
      console.error('Get orders failed:', error);
      throw error;
    }
  }

  async getOrderById(orderId) {
    try {
      const response = await fetch(`${this.baseURL}/api/orders/${orderId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(true)
      });

      return await response.json();
    } catch (error) {
      console.error('Get order by ID failed:', error);
      throw error;
    }
  }

  // ===================
  // SHIPROCKET APIS
  // ===================
  
  async createShiprocketOrder(orderData) {
    try {
      const response = await fetch(`${this.baseURL}/api/shiprocket/create-shiprocket-order`, {
        method: 'POST',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify(orderData)
      });

      return await response.json();
    } catch (error) {
      console.error('Create Shiprocket order failed:', error);
      throw error;
    }
  }

  async generateAWB(shipmentId) {
    try {
      const response = await fetch(`${this.baseURL}/api/shiprocket/generate-awb`, {
        method: 'POST',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify({ shipment_id: shipmentId })
      });

      return await response.json();
    } catch (error) {
      console.error('Generate AWB failed:', error);
      throw error;
    }
  }

  async trackShipment(awbCode) {
    try {
      const response = await fetch(`${this.baseURL}/api/shiprocket/track-shipment`, {
        method: 'POST',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify({ awb_code: awbCode })
      });

      return await response.json();
    } catch (error) {
      console.error('Track shipment failed:', error);
      throw error;
    }
  }

  async processReturnAWB(orderData) {
    try {
      const response = await fetch(`${this.baseURL}/api/shiprocket/process-return-awb`, {
        method: 'POST',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify(orderData)
      });

      return await response.json();
    } catch (error) {
      console.error('Process return AWB failed:', error);
      throw error;
    }
  }

  async checkServiceability(serviceabilityData) {
    try {
      const response = await fetch(`${this.baseURL}/api/shiprocket/check-serviceability`, {
        method: 'POST',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify(serviceabilityData)
      });

      return await response.json();
    } catch (error) {
      console.error('Check serviceability failed:', error);
      throw error;
    }
  }

  // ===================
  // USER PROFILE APIS
  // ===================
  
  async getUserProfile() {
    try {
      const response = await fetch(`${this.baseURL}/api/user/profile`, {
        method: 'GET',
        headers: this.getAuthHeaders(true)
      });

      return await response.json();
    } catch (error) {
      console.error('Get user profile failed:', error);
      throw error;
    }
  }

  async updateUserProfile(profileData) {
    try {
      const response = await fetch(`${this.baseURL}/api/user/profile`, {
        method: 'PUT',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify(profileData)
      });

      return await response.json();
    } catch (error) {
      console.error('Update user profile failed:', error);
      throw error;
    }
  }

  // ===================
  // ADDRESS APIS
  // ===================
  
  async getAddresses() {
    try {
      const response = await fetch(`${this.baseURL}/api/address/user`, {
        method: 'GET',
        headers: this.getAuthHeaders(true)
      });

      return await response.json();
    } catch (error) {
      console.error('Get addresses failed:', error);
      throw error;
    }
  }

  async addAddress(addressData) {
    try {
      const response = await fetch(`${this.baseURL}/api/address/`, {
        method: 'POST',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify(addressData)
      });

      return await response.json();
    } catch (error) {
      console.error('Add address failed:', error);
      throw error;
    }
  }

  async updateAddress(addressId, addressData) {
    try {
      const response = await fetch(`${this.baseURL}/api/address/${addressId}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(true),
        body: JSON.stringify(addressData)
      });

      return await response.json();
    } catch (error) {
      console.error('Update address failed:', error);
      throw error;
    }
  }

  async deleteAddress(addressId) {
    try {
      const response = await fetch(`${this.baseURL}/api/address/${addressId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(true)
      });

      return await response.json();
    } catch (error) {
      console.error('Delete address failed:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new YoraaApiService();
```

---

## 🔄 **REACT INTEGRATION EXAMPLE**

### **1. Setup API Service Hook**
```javascript
// hooks/useYoraaApi.js
import { useState, useEffect } from 'react';
import YoraaApiService from '../services/YoraaApiService';

export const useYoraaApi = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const callApi = async (apiFunction, ...args) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await apiFunction(...args);
      setIsLoading(false);
      return result;
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
      throw err;
    }
  };

  return { callApi, isLoading, error };
};

// hooks/useCart.js
export const useCart = () => {
  const [cart, setCart] = useState([]);
  const { callApi, isLoading, error } = useYoraaApi();

  const addToCart = async (itemData) => {
    const result = await callApi(YoraaApiService.addToCart.bind(YoraaApiService), itemData);
    if (result.success) {
      await loadCart();
    }
    return result;
  };

  const loadCart = async () => {
    const result = await callApi(YoraaApiService.getCart.bind(YoraaApiService));
    if (result.success) {
      setCart(result.data);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  return { cart, addToCart, loadCart, isLoading, error };
};
```

### **2. Authentication Component**
```javascript
// components/Auth/AuthProvider.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import YoraaApiService from '../services/YoraaApiService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already authenticated
    const token = localStorage.getItem('authToken');
    if (token) {
      setIsAuthenticated(true);
      loadUserProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const loadUserProfile = async () => {
    try {
      const result = await YoraaApiService.getUserProfile();
      if (result.success) {
        setUser(result.data);
      }
    } catch (error) {
      console.error('Failed to load user profile:', error);
      // Token might be invalid, logout
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (firebaseIdToken) => {
    try {
      setLoading(true);
      const result = await YoraaApiService.loginWithFirebase(firebaseIdToken);
      
      if (result.success) {
        setUser(result.user);
        setIsAuthenticated(true);
        return result;
      } else {
        throw new Error(result.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    YoraaApiService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
```

### **3. Product Listing Component**
```javascript
// components/Products/ProductList.jsx
import React, { useState, useEffect } from 'react';
import YoraaApiService from '../../services/YoraaApiService';
import { useCart } from '../../hooks/useCart';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const result = await YoraaApiService.getProducts();
      if (result.success) {
        setProducts(result.data);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (product, size, quantity = 1) => {
    try {
      await addToCart({
        itemId: product._id,
        size: size,
        sku: product.sku,
        quantity: quantity
      });
      
      alert('Item added to cart successfully!');
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Failed to add item to cart');
    }
  };

  if (loading) return <div>Loading products...</div>;

  return (
    <div className="product-grid">
      {products.map(product => (
        <div key={product._id} className="product-card">
          <img src={product.image} alt={product.name} />
          <h3>{product.name}</h3>
          <p>₹{product.price}</p>
          <button 
            onClick={() => handleAddToCart(product, 'M')}
            className="add-to-cart-btn"
          >
            Add to Cart
          </button>
        </div>
      ))}
    </div>
  );
};

export default ProductList;
```

### **4. Checkout Component**
```javascript
// components/Checkout/CheckoutForm.jsx
import React, { useState } from 'react';
import { useAuth } from '../Auth/AuthProvider';
import YoraaApiService from '../../services/YoraaApiService';

const CheckoutForm = ({ cartItems, onSuccess, onError }) => {
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserInfoModal, setShowUserInfoModal] = useState(false);
  const [userInfoRequired, setUserInfoRequired] = useState([]);

  const handleCheckout = async (orderData) => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    setLoading(true);
    
    try {
      const result = await YoraaApiService.createOrder(orderData);
      
      if (result.success) {
        onSuccess(result.data);
      }
    } catch (error) {
      if (error.message === 'AUTHENTICATION_REQUIRED') {
        setShowAuthModal(true);
      } else if (error.message === 'USER_INFO_REQUIRED') {
        // Handle user info requirement
        setUserInfoRequired(['email', 'phone']); // Example
        setShowUserInfoModal(true);
      } else {
        onError(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-form">
      {/* Checkout form UI */}
      <button 
        onClick={() => handleCheckout({ /* order data */ })}
        disabled={loading}
      >
        {loading ? 'Processing...' : 'Place Order'}
      </button>
      
      {/* Modals for authentication and user info */}
      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}
      
      {showUserInfoModal && (
        <UserInfoModal 
          requiredFields={userInfoRequired}
          onClose={() => setShowUserInfoModal(false)}
        />
      )}
    </div>
  );
};
```

---

## 🧪 **TESTING YOUR CONNECTION**

### **Basic Connection Test**
```javascript
// Test in browser console
YoraaApiService.getProducts()
  .then(result => console.log('✅ Products loaded:', result))
  .catch(error => console.error('❌ Failed:', error));
```

### **Guest Cart Test**
```javascript
// Test guest cart functionality
YoraaApiService.addToCart({
  itemId: 'test_item_id',
  size: 'M',
  sku: 'TEST_SKU',
  quantity: 1
})
.then(result => console.log('✅ Added to cart:', result))
.catch(error => console.error('❌ Failed:', error));
```

### **Authentication Test**
```javascript
// Test authentication (replace with real Firebase ID token)
YoraaApiService.loginWithFirebase('your_firebase_id_token')
  .then(result => console.log('✅ Login successful:', result))
  .catch(error => console.error('❌ Login failed:', error));
```

---

## 🔧 **ENVIRONMENT SETUP**

### **1. Install Dependencies**
```bash
# If using axios instead of fetch
npm install axios

# For React projects
npm install react react-dom

# For state management (optional)
npm install zustand # or redux-toolkit
```

### **2. Environment Variables**
```javascript
// .env.local (for Next.js) or .env (for React)
REACT_APP_API_BASE_URL=http://localhost:8080
REACT_APP_FIREBASE_CONFIG=your_firebase_config
```

### **3. Cors Configuration**
The backend already has CORS enabled, but if you face issues:
```javascript
// Backend is configured to accept requests from any origin
// No additional configuration needed on frontend
```

---

## 📋 **INTEGRATION CHECKLIST**

### **✅ IMMEDIATE TASKS**
- [ ] Copy YoraaApiService class to your project
- [ ] Update your API base URL to `http://localhost:8080`
- [ ] Test basic connection with `YoraaApiService.getProducts()`
- [ ] Implement guest session management
- [ ] Update your cart/wishlist components
- [ ] Test authentication flow
- [ ] Implement checkout validation

### **✅ TESTING PRIORITIES**
1. **Connection Test** - Verify API calls work
2. **Guest Features** - Cart/wishlist without auth
3. **Authentication** - Firebase login integration
4. **Data Transfer** - Guest to authenticated user
5. **Checkout Flow** - Order creation with validation
6. **Shiprocket** - Shipping integration
7. **Error Handling** - All failure scenarios

---

## 🚨 **TROUBLESHOOTING**

### **Connection Issues**
```javascript
// Check if backend is running
fetch('http://localhost:8080/')
  .then(res => console.log('Backend status:', res.status))
  .catch(err => console.error('Backend not accessible:', err));
```

### **CORS Errors**
- Backend has CORS enabled for all origins
- If issues persist, check browser console for specific error messages
- Ensure you're using `http://localhost:8080` (not `127.0.0.1` or IP)

### **Authentication Issues**
```javascript
// Check stored token
console.log('Stored token:', localStorage.getItem('authToken'));

// Test token validity
YoraaApiService.getUserProfile()
  .then(result => console.log('Token valid:', result))
  .catch(error => console.log('Token invalid:', error));
```

### **API Response Issues**
```javascript
// Enable detailed logging in YoraaApiService
// Add this to each API method for debugging:
console.log('Request URL:', url);
console.log('Request headers:', headers);
console.log('Response:', await response.json());
```

---

**🚀 YOUR BACKEND IS READY - START CONNECTING NOW!**

**Server**: ✅ `http://localhost:8080`  
**APIs**: ✅ All endpoints ready  
**Authentication**: ✅ Guest + Auth modes  
**Documentation**: ✅ Complete implementation guide  

**Next Step**: Copy the YoraaApiService class and start testing!
