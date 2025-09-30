# Yoraa Mobile App - Backend API Integration Guide

## Overview

This document provides comprehensive information about all backend APIs that require frontend integration for the Yoraa mobile application. The backend is built with Node.js, Express.js, and MongoDB, providing RESTful APIs for all app functionalities.

## Base Configuration

### API Base URL
```
Development: http://localhost:8080/api
Production: [Your Production URL]/api
```

### Authentication
Most endpoints require JWT authentication via Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

### Response Format
All APIs follow a standardized response format:
```json
{
  "data": {...},           // Response data or null
  "message": "string",     // Success/error message  
  "success": boolean,      // Operation status
  "status": number,        // HTTP status code
  "error": "string"        // Error details (optional)
}
```

## Health Check Endpoints

### Server Status
```
GET /health
GET /api/health
GET /api/status
```
Use these to check if the backend is operational.

---

## 1. Authentication & User Management

### 1.1 Authentication Routes (`/api/auth`)

#### User Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### User Signup
```
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "user@example.com", 
  "password": "password123",
  "phone": "+91XXXXXXXXXX"
}
```

#### Firebase Authentication
```
POST /api/auth/signup/firebase
POST /api/auth/register/firebase
POST /api/auth/login/firebase
POST /api/auth/apple-signin

{
  "firebaseToken": "firebase_id_token",
  "additionalUserData": {...}
}
```

#### OTP Operations
```
POST /api/auth/generate-otp
{
  "phone": "+91XXXXXXXXXX"
}

POST /api/auth/verifyOtp
{
  "phone": "+91XXXXXXXXXX",
  "otp": "123456"
}

POST /api/auth/verifyFirebaseOtp
{
  "firebaseToken": "token",
  "otp": "123456"
}
```

#### Password & Email Management
```
POST /api/auth/sendVerificationEmail
POST /api/auth/verifyEmail
POST /api/auth/resetPassword
```

#### Token Management
```
POST /api/auth/refresh-token
Authorization: Bearer <current_token>

GET /api/auth/logout
```

#### User Account Management
```
DELETE /api/auth/deleteUser
Authorization: Bearer <jwt_token>

GET /api/auth/totalUsersCount
Authorization: Bearer <jwt_token>
```

### 1.2 User Management Routes (`/api/user`)

#### Get Current User
```
GET /api/user/getUser
Authorization: Bearer <jwt_token>
```

#### Update User Profile
```
PATCH /api/user/:userId
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "new@example.com",
  "phone": "+91XXXXXXXXXX"
}
```

#### Get All Users (Admin)
```
GET /api/user/getAlluser
Authorization: Bearer <jwt_token>
```

---

## 2. Product Catalog

### 2.1 Items/Products (`/api/items` or `/api/products`)

#### Get All Products
```
GET /api/items/
GET /api/products/
```

#### Get Product by ID
```
GET /api/items/:itemId
GET /api/products/:itemId
```

#### Get Products by Category
```
GET /api/items/subcategory/:subCategoryId
GET /api/items/latest-items/:subCategoryId
```

#### Get Products by Status
```
GET /api/items/status/:status
// status: draft, live, scheduled
```

#### Product Recommendations
```
GET /api/items/:itemId/recommendation-settings
```

### 2.2 Categories (`/api/categories`)

#### Get All Categories
```
GET /api/categories/
```

#### Get Category by ID
```
GET /api/categories/:categoryId
```

### 2.3 Subcategories (`/api/subcategories`)

#### Get All Subcategories
```
GET /api/subcategories/
```

#### Get Subcategories by Category
```
GET /api/subcategories/category/:categoryId
```

---

## 3. Shopping Cart

### Cart Management (`/api/cart`)

#### Add Item to Cart
```
POST /api/cart/
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "itemId": "product_object_id",
  "size": "M",
  "sku": "optional_sku",
  "quantity": 2
}
```

#### Get User Cart
```
GET /api/cart/user
Authorization: Bearer <jwt_token>
```

#### Update Cart Item
```
PATCH /api/cart/:cartItemId
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "quantity": 3,
  "size": "L",
  "sku": "new_sku"
}
```

#### Remove Cart Item
```
DELETE /api/cart/:cartItemId
Authorization: Bearer <jwt_token>

DELETE /api/cart/item/:itemId
Authorization: Bearer <jwt_token>
```

#### Clear Entire Cart
```
DELETE /api/cart/user/delete
Authorization: Bearer <jwt_token>
```

---

## 4. Wishlist

### Wishlist Management (`/api/wishlist`)

#### Add to Wishlist
```
POST /api/wishlist/add
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "itemId": "product_object_id"
}
```

#### Get User Wishlist
```
GET /api/wishlist/
Authorization: Bearer <jwt_token>
```

#### Remove from Wishlist
```
DELETE /api/wishlist/remove/:itemId
Authorization: Bearer <jwt_token>
```

#### Clear Wishlist
```
DELETE /api/wishlist/clear
Authorization: Bearer <jwt_token>
```

---

## 5. Address Management

### Address Operations (`/api/address`)

#### Create Address
```
POST /api/address/createAddress
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "John Doe",
  "phone": "+91XXXXXXXXXX",
  "addressLine1": "123 Main Street",
  "addressLine2": "Apartment 4B",
  "city": "Mumbai",
  "state": "Maharashtra", 
  "pincode": "400001",
  "isDefault": true
}
```

#### Get User Addresses
```
GET /api/address/user
Authorization: Bearer <jwt_token>
```

#### Update Address
```
PATCH /api/address/updateById/:addressId
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Updated Name",
  "addressLine1": "Updated Address"
}
```

#### Delete Address
```
DELETE /api/address/deleteById/:addressId
Authorization: Bearer <jwt_token>
```

---

## 6. Payment & Orders

### 6.1 Payment Processing (`/api/razorpay`)

#### Create Payment Order
```
POST /api/razorpay/create-order
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "amount": 1500,
  "currency": "INR",
  "items": [
    {
      "itemId": "product_id",
      "quantity": 2,
      "size": "M", 
      "sku": "product_sku"
    }
  ],
  "addressId": "delivery_address_id",
  "promoCode": "optional_promo_code"
}
```

#### Verify Payment
```
POST /api/razorpay/verify-payment
Content-Type: application/json

{
  "razorpay_order_id": "order_id",
  "razorpay_payment_id": "payment_id", 
  "razorpay_signature": "signature"
}
```

### 6.2 Order Management (`/api/orders`)

#### Get User Orders
```
GET /api/orders/getAllByUser
Authorization: Bearer <jwt_token>
```

#### Get Order Status Counts
```
GET /api/orders/status-counts
Authorization: Bearer <jwt_token>
```

#### Get Delivered Orders
```
GET /api/orders/delivered
Authorization: Bearer <jwt_token>
```

#### Cancel Order
```
POST /api/orders/cancel/:orderId
Content-Type: application/json

{
  "reason": "Changed mind"
}
```

#### Create Return Request
```
POST /api/orders/return
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

{
  "orderId": "order_id",
  "reason": "Defective product",
  "description": "Product has manufacturing defect",
  "images": [file1, file2, file3] // Up to 3 image files
}
```

#### Create Exchange Request  
```
POST /api/orders/exchange
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

{
  "orderId": "order_id",
  "reason": "Wrong size",
  "newSize": "L",
  "description": "Need larger size",
  "images": [file1, file2, file3] // Up to 3 image files
}
```

#### Get Exchange Orders
```
GET /api/orders/exchange-orders
Authorization: Bearer <jwt_token>
```

#### Get Return Orders
```
GET /api/orders/return-orders
Authorization: Bearer <jwt_token>
```

#### Track Order (Shiprocket)
```
GET /api/orders/shiprocket/track/:awbCode
```

---

## 7. Reviews & Ratings

### Review Management (`/api/reviews`)

#### Create Review
```
POST /api/reviews/user/:itemId/reviews
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "rating": 5,
  "title": "Great product!",
  "comment": "Excellent quality and fast delivery",
  "images": ["image_url1", "image_url2"]
}
```

#### Get Product Reviews
```
GET /api/reviews/public/:itemId/reviews
GET /api/reviews/user/:itemId/reviews
```

#### Update Review
```
PUT /api/reviews/user/:itemId/reviews/:reviewId
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "rating": 4,
  "title": "Updated review",
  "comment": "Updated comment"
}
```

#### Delete Review
```
DELETE /api/reviews/user/:itemId/reviews/:reviewId
Authorization: Bearer <jwt_token>
```

#### Get Average Rating
```
GET /api/reviews/public/:itemId/average-rating
GET /api/reviews/user/:itemId/average-rating
```

---

## 8. Notifications

### Push Notification Management (`/api/notifications`)

#### Upload Notification Image
```
POST /api/notifications/upload-notification-image
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

{
  "image": file
}
```

#### Send Push Notification (Admin)
```
POST /api/notifications/send-notification
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "title": "New Offer!",
  "body": "50% off on all items",
  "imageUrl": "optional_image_url",
  "targetUsers": ["user_id1", "user_id2"], // Optional, empty for all users
  "data": {
    "action": "open_category",
    "categoryId": "category_id"
  }
}
```

#### Get User Notifications
```
GET /api/notifications/user/:userId
Authorization: Bearer <jwt_token>
```

#### Mark Notification as Read
```
PATCH /api/notifications/:notificationId/read
Authorization: Bearer <jwt_token>
```

---

## 9. Points & Rewards System

### Points Management (`/api/points`)

#### Get Current User Points
```
GET /api/points/user
Authorization: Bearer <jwt_token>
```

#### Redeem Points
```
POST /api/points/redeem
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "points": 100,
  "rewardType": "discount",
  "orderId": "optional_order_id"
}
```

#### Get Points Configuration
```
GET /api/points/config
Authorization: Bearer <jwt_token>
```

---

## 10. Promo Codes

### Promo Code Operations (`/api/promoCode`)

#### Get Available Promo Codes
```
GET /api/promoCode/active
Authorization: Bearer <jwt_token>
```

#### Validate Promo Code
```
POST /api/promoCode/validate
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "code": "SAVE20",
  "orderAmount": 1500,
  "items": [
    {
      "itemId": "product_id",
      "quantity": 2
    }
  ]
}
```

#### Apply Promo Code
```
POST /api/promoCode/apply
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "code": "SAVE20",
  "orderId": "order_id"
}
```

---

## 11. Invite Friends

### Referral System (`/api/invite-friend`)

#### Send Invitation
```
POST /api/invite-friend/send
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "friendEmail": "friend@example.com",
  "friendPhone": "+91XXXXXXXXXX",
  "message": "Join me on Yoraa!"
}
```

#### Get Referral Status
```
GET /api/invite-friend/status
Authorization: Bearer <jwt_token>
```

#### Get Referral History
```
GET /api/invite-friend/history
Authorization: Bearer <jwt_token>
```

---

## 12. Filters & Search

### Product Filtering (`/api/filters`)

#### Get Available Filters
```
GET /api/filters/
```

#### Get Filters by Category
```
GET /api/filters/category/:categoryId
```

#### Apply Filters
```
POST /api/filters/apply
Content-Type: application/json

{
  "categoryId": "category_id",
  "filters": {
    "color": ["red", "blue"],
    "size": ["M", "L"],
    "priceRange": {
      "min": 500,
      "max": 2000
    },
    "brand": ["brand1", "brand2"]
  },
  "sortBy": "price_low_to_high", // price_low_to_high, price_high_to_low, newest, rating
  "page": 1,
  "limit": 20
}
```

---

## 13. Banners & Content

### Banner Management (`/api/banners`)

#### Get Active Banners
```
GET /api/banners/active
```

#### Get Banners by Type
```
GET /api/banners/type/:bannerType
// bannerType: home, category, promotional
```

---

## 14. Settings & Privacy

### App Settings (`/api/settings`)

#### Get App Settings
```
GET /api/settings/app
```

#### Update User Preferences
```
PATCH /api/settings/user
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "notificationsEnabled": true,
  "emailNotifications": false,
  "smsNotifications": true,
  "language": "en",
  "currency": "INR"
}
```

### Privacy Policy (`/api/privacyPolicy`)

#### Get Privacy Policy
```
GET /api/privacyPolicy/
```

#### Get Terms of Service
```
GET /api/privacyPolicy/terms
```

---

## 15. Inbox/Messaging

### User Inbox (`/api/inbox`)

#### Get User Messages
```
GET /api/inbox/user
Authorization: Bearer <jwt_token>
```

#### Mark Message as Read
```
PATCH /api/inbox/:messageId/read
Authorization: Bearer <jwt_token>
```

#### Delete Message
```
DELETE /api/inbox/:messageId
Authorization: Bearer <jwt_token>
```

---

## Error Handling

### Common Error Responses

#### Authentication Errors (401)
```json
{
  "success": false,
  "message": "Token missing, please login again",
  "status": 401
}
```

#### Validation Errors (400)
```json
{
  "success": false,
  "message": "Invalid input data",
  "status": 400,
  "data": {
    "field": "email",
    "issue": "Invalid email format"
  }
}
```

#### Not Found Errors (404)
```json
{
  "success": false,
  "message": "Resource not found",
  "status": 404
}
```

#### Server Errors (500)
```json
{
  "success": false,
  "message": "Internal server error",
  "status": 500
}
```

---

## Frontend Implementation Guidelines

### 1. Authentication Flow
1. **Login/Signup**: Store JWT token securely (AsyncStorage/SecureStore)
2. **Token Refresh**: Implement automatic token refresh on 401 errors
3. **Logout**: Clear stored tokens and user data

### 2. API Integration Best Practices
1. **Loading States**: Show loading indicators during API calls
2. **Error Handling**: Display user-friendly error messages
3. **Retry Logic**: Implement retry for failed network requests
4. **Caching**: Cache frequently accessed data (products, categories)
5. **Offline Support**: Handle offline scenarios gracefully

### 3. Cart & Wishlist Management
1. **Optimistic Updates**: Update UI immediately, rollback on failure
2. **Sync on App Launch**: Sync local cart/wishlist with server
3. **Stock Validation**: Check stock before checkout

### 4. Image Handling
1. **Lazy Loading**: Load images on demand
2. **Caching**: Cache product images locally
3. **Compression**: Compress images before upload

### 5. Push Notifications
1. **FCM Integration**: Set up Firebase Cloud Messaging
2. **Token Management**: Update FCM token on app launch
3. **Deep Linking**: Handle notification taps with proper navigation

### 6. Performance Optimization
1. **Pagination**: Implement infinite scroll for large lists
2. **Search Debouncing**: Debounce search queries
3. **Memory Management**: Dispose unused resources

### 7. Security Considerations
1. **Token Storage**: Use secure storage for tokens
2. **API Keys**: Never expose API keys in client code
3. **Input Validation**: Validate user inputs client-side
4. **HTTPS Only**: Always use HTTPS for API calls

---

## Testing Endpoints

Use these example requests to test API integration:

### Test Authentication
```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get user profile
curl -X GET http://localhost:8080/api/user/getUser \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Test Product APIs
```bash
# Get all products
curl -X GET http://localhost:8080/api/products/

# Get product by ID
curl -X GET http://localhost:8080/api/products/PRODUCT_ID
```

### Test Cart Operations
```bash
# Add to cart
curl -X POST http://localhost:8080/api/cart/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"itemId":"PRODUCT_ID","size":"M","quantity":1}'

# Get cart
curl -X GET http://localhost:8080/api/cart/user \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Support & Documentation

### API Documentation Tools
- Use tools like Postman or Insomnia to test APIs
- Import the provided Postman collections for quick testing
- Refer to the backend code for detailed parameter specifications

### Environment Setup
1. Ensure backend server is running on correct port
2. Update API base URLs in your app configuration
3. Configure proper CORS settings for your development environment

### Common Issues & Solutions
1. **CORS Errors**: Ensure your app domain is added to CORS whitelist
2. **Token Expiry**: Implement automatic token refresh
3. **Network Timeouts**: Set appropriate timeout values
4. **Image Loading**: Handle image loading failures gracefully

This documentation covers all the major APIs required for the Yoraa mobile app. For specific implementation details or additional endpoints, refer to the backend route files or contact the backend development team.
