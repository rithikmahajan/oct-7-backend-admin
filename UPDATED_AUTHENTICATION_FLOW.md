# 🔐 UPDATED AUTHENTICATION FLOW DOCUMENTATION

## 📋 **NEW AUTHENTICATION SYSTEM**

**Date**: October 1, 2025  
**Status**: ✅ Implemented  
**Breaking Changes**: None (backward compatible)

---

## 🎯 **AUTHENTICATION FLOW OVERVIEW**

### **🔓 Guest User Experience**
- **Cart & Wishlist**: ✅ Can add/remove items without authentication
- **Browse Products**: ✅ Full access to catalog
- **Checkout**: ❌ Must authenticate and provide valid email + phone

### **🔐 Authenticated User Experience**  
- **All Features**: ✅ Full access to all functionality
- **Checkout**: ✅ Must have valid email and phone number
- **Cart Transfer**: ✅ Guest cart automatically merged after login

---

## 🆕 **NEW MODELS ADDED**

### **1. GuestCart Model**
**File**: `/src/models/GuestCart.js`

```javascript
{
  sessionId: String,      // Frontend-generated session ID
  item: ObjectId,         // Reference to Item
  size: String,           // Item size
  sku: String,            // Stock keeping unit
  quantity: Number,       // Cart quantity
  deviceId: String,       // Optional device tracking
  expiresAt: Date        // Auto-delete after 30 days
}
```

### **2. GuestWishlist Model**
**File**: `/src/models/GuestWishlist.js`

```javascript
{
  sessionId: String,      // Frontend-generated session ID
  item: ObjectId,         // Reference to Item  
  deviceId: String,       // Optional device tracking
  expiresAt: Date        // Auto-delete after 30 days
}
```

---

## 🔧 **NEW MIDDLEWARE ADDED**

### **1. Optional Authentication**
**File**: `/src/middleware/OptionalAuth.js`

```javascript
// Allows both authenticated and guest users
exports.optionalVerifyToken = (req, res, next) => {
  // Sets req.user = null for guest users
  // Sets req.user = decoded_token for authenticated users
}

// Requires authentication for checkout
exports.requireAuthForCheckout = (req, res, next) => {
  // Returns 401 if no valid authentication token
}

// Validates user has email and phone for checkout  
exports.validateCheckoutRequirements = (req, res, next) => {
  // Returns 400 if missing valid email or phone
}
```

---

## 🛒 **UPDATED API ENDPOINTS**

### **Cart APIs**

#### **Add to Cart** (Updated)
```http
POST /api/cart/
Authorization: Bearer <token> (Optional)
Content-Type: application/json
```

**Request (Authenticated User):**
```json
{
  "itemId": "item_id",
  "size": "M", 
  "sku": "SKU123",
  "quantity": 2
}
```

**Request (Guest User):**
```json
{
  "itemId": "item_id",
  "size": "M",
  "sku": "SKU123", 
  "quantity": 2,
  "sessionId": "guest_session_123"
}
```

#### **Get Cart** (Updated)
```http
GET /api/cart/user?sessionId=guest_session_123
Authorization: Bearer <token> (Optional)
```

#### **Transfer Guest Cart** (New)
```http
POST /api/cart/transfer
Authorization: Bearer <token> (Required)
Content-Type: application/json
```

**Request:**
```json
{
  "sessionId": "guest_session_123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transferredItems": 3
  },
  "message": "Guest cart transferred successfully"
}
```

---

### **Wishlist APIs**

#### **Add to Wishlist** (Updated)
```http
POST /api/wishlist/add
Authorization: Bearer <token> (Optional)
Content-Type: application/json
```

**Request (Authenticated User):**
```json
{
  "itemId": "item_id"
}
```

**Request (Guest User):**
```json
{
  "itemId": "item_id",
  "sessionId": "guest_session_123"
}
```

#### **Get Wishlist** (Updated)
```http
GET /api/wishlist/?sessionId=guest_session_123&page=1&limit=10
Authorization: Bearer <token> (Optional)
```

#### **Transfer Guest Wishlist** (New)
```http
POST /api/wishlist/transfer
Authorization: Bearer <token> (Required)
Content-Type: application/json
```

**Request:**
```json
{
  "sessionId": "guest_session_123"
}
```

---

### **Checkout APIs**

#### **Create Order** (Enhanced Validation)
```http
POST /api/payment/create-order
Authorization: Bearer <token> (Required)
Content-Type: application/json
```

**Enhanced Error Responses:**
```json
// Missing Authentication
{
  "success": false,
  "message": "Authentication required for checkout. Please login with Apple, Google, phone number, or email.",
  "requireAuth": true
}

// Missing User Information  
{
  "success": false,
  "message": "Please provide valid email address and valid phone number to proceed with checkout.",
  "missingFields": ["valid email address", "valid phone number"],
  "requiresUserInfo": true,
  "userInfo": {
    "hasValidEmail": false,
    "hasValidPhone": false,
    "currentEmail": "demo@example.com",
    "currentPhone": "1234567890"
  }
}
```

---

## 📱 **FRONTEND INTEGRATION GUIDE**

### **1. Session Management**

```javascript
// Generate session ID for guest users
const generateSessionId = () => {
  return `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Store session ID in local storage
const sessionId = localStorage.getItem('guestSessionId') || generateSessionId();
localStorage.setItem('guestSessionId', sessionId);
```

### **2. Cart Operations for Guests**

```javascript
// Add to cart (guest)
const addToCartGuest = async (itemId, size, sku, quantity) => {
  const response = await fetch('/api/cart/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      itemId,
      size, 
      sku,
      quantity,
      sessionId: localStorage.getItem('guestSessionId')
    })
  });
  return response.json();
};

// Get cart (guest)
const getCartGuest = async () => {
  const sessionId = localStorage.getItem('guestSessionId');
  const response = await fetch(`/api/cart/user?sessionId=${sessionId}`);
  return response.json();
};
```

### **3. Authentication & Transfer Flow**

```javascript
// After successful login/signup
const handleSuccessfulAuth = async (authToken) => {
  // Store auth token
  localStorage.setItem('authToken', authToken);
  
  // Transfer guest cart/wishlist
  const sessionId = localStorage.getItem('guestSessionId');
  if (sessionId) {
    await transferGuestData(sessionId, authToken);
    localStorage.removeItem('guestSessionId');
  }
};

const transferGuestData = async (sessionId, authToken) => {
  // Transfer cart
  await fetch('/api/cart/transfer', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ sessionId })
  });

  // Transfer wishlist  
  await fetch('/api/wishlist/transfer', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ sessionId })
  });
};
```

### **4. Checkout Validation Handling**

```javascript
const handleCheckout = async () => {
  try {
    const response = await fetch('/api/payment/create-order', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    });

    const result = await response.json();
    
    if (!result.success) {
      if (result.requireAuth) {
        // Redirect to login
        navigateToLogin();
      } else if (result.requiresUserInfo) {
        // Show user info collection form
        showUserInfoForm(result.userInfo, result.missingFields);
      }
    }
  } catch (error) {
    console.error('Checkout error:', error);
  }
};
```

---

## 🔄 **AUTHENTICATION FLOW SCENARIOS**

### **Scenario 1: Complete Guest Flow**
1. User opens app (not logged in)
2. User browses products ✅
3. User adds items to cart ✅ (using sessionId)
4. User adds items to wishlist ✅ (using sessionId)
5. User goes to checkout ❌ (redirected to login)
6. User logs in with Apple/Google/Email/Phone ✅
7. Guest cart/wishlist automatically transferred ✅
8. User completes checkout ✅ (if email/phone valid)

### **Scenario 2: Missing User Info at Checkout**
1. User logs in with Apple (no email provided)
2. User has items in cart ✅
3. User goes to checkout ❌ (missing email/phone)
4. System shows form to collect email/phone ✅
5. User provides email/phone ✅
6. User completes checkout ✅

### **Scenario 3: Returning User**
1. User already logged in ✅
2. User has valid email/phone ✅
3. User adds items to cart ✅ (normal flow)
4. User goes to checkout ✅ (no additional steps)

---

## 🛡️ **SECURITY CONSIDERATIONS**

### **Guest Session Security**
- **Session Expiry**: Guest carts auto-delete after 30 days
- **Device Tracking**: Optional device ID for better session management
- **No PII Storage**: No personal information stored for guests
- **Rate Limiting**: Standard API rate limits apply

### **Authentication Requirements**
- **Checkout Mandatory**: Authentication required for all payments
- **Valid Credentials**: Email and phone number must be real/valid
- **Token Validation**: JWT tokens validated for all checkout operations
- **User Verification**: Optional email/phone verification for enhanced security

---

## 📊 **DATABASE IMPACT**

### **New Collections**
- `guestcarts` - Guest cart items with TTL index
- `guestwishlists` - Guest wishlist items with TTL index

### **Existing Collections** (No Changes)
- `carts` - Authenticated user carts (unchanged)
- `wishlists` - Authenticated user wishlists (unchanged)
- `users` - User accounts (unchanged)
- `orders` - Order records (unchanged)

### **Performance Considerations**
- **TTL Indexes**: Automatic cleanup of expired guest data
- **Composite Indexes**: Optimized queries for sessionId + itemId
- **Transfer Operations**: Batch operations for cart/wishlist transfer

---

## ✅ **TESTING CHECKLIST**

### **Guest User Flow**
- [ ] Add items to cart without authentication
- [ ] Add items to wishlist without authentication
- [ ] View cart/wishlist with sessionId
- [ ] Remove items from cart/wishlist
- [ ] Clear cart/wishlist
- [ ] Get redirected to login at checkout

### **Authentication Flow**
- [ ] Login with Apple ID
- [ ] Login with Google
- [ ] Login with email
- [ ] Login with phone number
- [ ] Guest cart/wishlist transfer after login
- [ ] Duplicate item handling during transfer

### **Checkout Validation**
- [ ] Checkout blocked without authentication
- [ ] Checkout blocked with invalid email
- [ ] Checkout blocked with invalid phone
- [ ] Successful checkout with valid credentials

### **Edge Cases**
- [ ] Multiple devices same session
- [ ] Session expiry handling
- [ ] Network interruption during transfer
- [ ] Invalid session ID handling

---

## 🚀 **DEPLOYMENT NOTES**

### **Backend Deployment**
1. ✅ New models added (GuestCart, GuestWishlist)
2. ✅ New middleware added (OptionalAuth)
3. ✅ Controllers updated (cart, wishlist)
4. ✅ Routes updated (cart, wishlist, payment)
5. ✅ No database migrations needed (new collections auto-created)

### **Frontend Requirements**
1. 🔄 Session ID generation and storage
2. 🔄 Updated API calls for guest operations
3. 🔄 Transfer logic after authentication
4. 🔄 Checkout validation error handling
5. 🔄 User info collection forms

---

**🎯 This update provides a seamless guest experience while maintaining security at checkout. All changes are backward compatible and enhance the user journey.**
