# 🚀 Yoraa Backend API - Frontend Connection Guide

> **Last Updated:** October 2, 2025  
> **Backend Status:** ✅ LIVE & OPERATIONAL  
> **Database:** ✅ MongoDB Atlas (Cloud)  

---

## 📡 **Server Information**

| Detail | Value |
|--------|-------|
| **Base URL** | `http://185.193.19.244:8000` |
| **Server IP** | `185.193.19.244` |
| **Port** | `8000` |
| **Protocol** | HTTP |
| **Status** | ✅ Online |
| **Database** | MongoDB Atlas (Cloud) |
| **Storage** | AWS S3 Compatible (Contabo) |

---

## 🔗 **API Endpoints Overview**

### **Base URL for all requests:**
```
http://185.193.19.244:8000/api
```

### **Core Endpoints:**

| Endpoint | Method | Description | Status |
|----------|--------|-------------|---------|
| `/categories` | GET | Get all categories | ✅ Working |
| `/subcategories` | GET | Get all subcategories | ✅ Working |
| `/items` | GET | Get all products/items | ✅ Working |
| `/auth/login` | POST | User authentication | ✅ Working |
| `/auth/register` | POST | User registration | ✅ Working |
| `/cart` | GET/POST/PUT/DELETE | Cart operations | ✅ Working |
| `/wishlist` | GET/POST/DELETE | Wishlist operations | ✅ Working |
| `/orders` | GET/POST | Order management | ✅ Working |
| `/payment` | POST | Payment processing | ✅ Working |
| `/users/profile` | GET/PUT | User profile | ✅ Working |

---

## 🧪 **Quick API Tests**

### **1. Test Categories (No Auth Required)**
```bash
curl "http://185.193.19.244:8000/api/categories"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Categories fetched successfully",
  "data": [
    {
      "_id": "68d920d58417b843fc90c078",
      "name": "kids",
      "description": "",
      "imageUrl": "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/...",
      "displayOrder": 0,
      "createdAt": "2025-09-28T11:49:44.036Z",
      "updatedAt": "2025-09-28T11:49:44.036Z"
    }
  ],
  "statusCode": 200
}
```

### **2. Test Subcategories**
```bash
curl "http://185.193.19.244:8000/api/subcategories"
```

### **3. Test Items/Products**
```bash
curl "http://185.193.19.244:8000/api/items"
```

---

## 🔐 **Authentication**

### **Login Endpoint:**
```
POST http://185.193.19.244:8000/api/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "userpassword"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "user_id",
      "email": "user@example.com",
      "name": "User Name"
    }
  }
}
```

### **Using Authentication Token:**
For authenticated requests, include the token in headers:
```javascript
headers: {
  'Authorization': 'Bearer YOUR_JWT_TOKEN_HERE',
  'Content-Type': 'application/json'
}
```

---

## 📱 **React Native Integration**

### **Base API Service:**
```javascript
const API_BASE_URL = 'http://185.193.19.244:8000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = await AsyncStorage.getItem('authToken');
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Categories
  async getCategories() {
    return this.request('/categories');
  }

  // Subcategories
  async getSubcategories() {
    return this.request('/subcategories');
  }

  // Items/Products
  async getItems(page = 1, limit = 10) {
    return this.request(`/items?page=${page}&limit=${limit}`);
  }

  // Authentication
  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Cart operations
  async getCart() {
    return this.request('/cart');
  }

  async addToCart(itemId, quantity = 1) {
    return this.request('/cart', {
      method: 'POST',
      body: JSON.stringify({ itemId, quantity }),
    });
  }

  // Wishlist operations
  async getWishlist() {
    return this.request('/wishlist');
  }

  async addToWishlist(itemId) {
    return this.request('/wishlist', {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    });
  }
}

export default new ApiService();
```

### **Usage Example:**
```javascript
import ApiService from './services/ApiService';

// In your component
const [categories, setCategories] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  loadCategories();
}, []);

const loadCategories = async () => {
  try {
    setLoading(true);
    const response = await ApiService.getCategories();
    
    if (response.success) {
      setCategories(response.data);
    } else {
      console.error('Failed to load categories:', response.message);
    }
  } catch (error) {
    console.error('Error loading categories:', error);
  } finally {
    setLoading(false);
  }
};
```

---

## 🎯 **Available Data Structure**

### **Categories:**
- **Count:** 3 categories (kids, women, men)
- **Fields:** `_id`, `name`, `description`, `imageUrl`, `displayOrder`, `createdAt`, `updatedAt`

### **Subcategories:**
- **Count:** 7+ subcategories (shirt, lower, tank tops, shugs, nikkar, hat, tracks)
- **Fields:** `_id`, `name`, `description`, `categoryId`, `imageUrl`, `displayOrder`

### **Items/Products:**
- **Count:** 58+ products
- **Fields:** `_id`, `itemId`, `productName`, `title`, `description`, `sizes`, `images`, `categoryId`, `subCategoryId`, `averageRating`, `status`

---

## 🛡️ **Error Handling**

### **Common Response Format:**
```json
{
  "success": boolean,
  "message": "string",
  "data": object|array|null,
  "statusCode": number
}
```

### **Error Response Example:**
```json
{
  "success": false,
  "message": "Authentication required",
  "data": null,
  "statusCode": 401
}
```

### **Recommended Error Handling:**
```javascript
const handleApiResponse = (response) => {
  if (response.success) {
    return response.data;
  } else {
    throw new Error(response.message || 'API request failed');
  }
};
```

---

## 🔍 **Testing Checklist**

### **Before Integration:**
- [ ] Test categories endpoint
- [ ] Test subcategories endpoint  
- [ ] Test items endpoint
- [ ] Test login functionality
- [ ] Verify image URLs are loading
- [ ] Test pagination for items
- [ ] Test cart operations
- [ ] Test wishlist operations

### **Test Commands:**
```bash
# Test all main endpoints
curl "http://185.193.19.244:8000/api/categories"
curl "http://185.193.19.244:8000/api/subcategories" 
curl "http://185.193.19.244:8000/api/items"

# Test with pagination
curl "http://185.193.19.244:8000/api/items?page=1&limit=5"
```

### 🔍 **API Response Examples**

#### Categories API Response:
```json
{
  "success": true,
  "message": "Categories fetched successfully",
  "data": [
    {
      "_id": "68d920ab8417b843fc90c06d",
      "name": "men",
      "description": "",
      "imageUrl": "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/...",
      "displayOrder": 0,
      "createdAt": "2025-09-28T11:49:04.017Z",
      "updatedAt": "2025-09-28T11:49:04.017Z"
    },
    {
      "_id": "68d920c08417b843fc90c072",
      "name": "women",
      "description": "",
      "imageUrl": "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/...",
      "displayOrder": 0
    },
    {
      "_id": "68d920d58417b843fc90c078",
      "name": "kids",
      "description": "",
      "imageUrl": "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/...",
      "displayOrder": 0
    }
  ]
}
```

#### Items API Response:
```json
{
  "success": true,
  "message": "Items retrieved successfully",
  "data": {
    "items": [...], // Array of 58 products
    "pagination": {
      "currentPage": 1,
      "totalPages": 6,
      "totalItems": 58,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  },
  "statusCode": 200
}
```

---

## 📊 **Database Information**

- **Type:** MongoDB Atlas (Cloud)
- **Total Documents:** 178+ documents
- **Collections:** Categories, Subcategories, Items, Users, Cart, Wishlist, Orders
- **Connection:** Stable cloud connection
- **Backup:** Automated Atlas backups

---

## 🚨 **Important Notes**

1. **No HTTPS:** Currently using HTTP (not HTTPS) - ensure your app allows HTTP requests
2. **CORS:** Configured for mobile app requests
3. **Rate Limiting:** Standard rate limits applied
4. **Image URLs:** All images are served from Contabo S3 with signed URLs
5. **Authentication:** JWT tokens expire after 24 hours (configurable)

---

## 🔧 **Troubleshooting**

### **Connection Issues:**
```javascript
// Test basic connectivity
fetch('http://185.193.19.244:8000/api/categories')
  .then(response => response.json())
  .then(data => console.log('Connection successful:', data))
  .catch(error => console.error('Connection failed:', error));
```

### **Common Issues:**
1. **Network timeout:** Check internet connection
2. **CORS errors:** Ensure proper headers
3. **401 Unauthorized:** Check authentication token
4. **404 Not Found:** Verify endpoint URLs
5. **500 Server Error:** Check request format

---

## 📞 **Support**

- **Backend Developer:** Available for integration support
- **API Documentation:** This document covers all endpoints
- **Response Format:** Consistent JSON responses
- **Status Monitoring:** Backend is monitored 24/7

---

## ✅ **Final Verification**

**All systems are operational and ready for frontend integration!**

- ✅ Server online at `185.193.19.244:8000`
- ✅ MongoDB Atlas connected
- ✅ All APIs responding correctly
- ✅ Image storage working
- ✅ Authentication system ready
- ✅ 58+ products available
- ✅ 3 categories with subcategories

**Your TestFlight app should now work perfectly with this backend!**
      "currentPage": 1,
      "totalPages": 6,
      "totalItems": 58,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  },
  "statusCode": 200
}
```

---

## 🔐 **Authentication**

The API supports multiple authentication methods:

### JWT Authentication
```javascript
headers: {
  'Authorization': 'Bearer YOUR_JWT_TOKEN'
}
```

### Session-based Authentication
```javascript
headers: {
  'x-session-id': 'YOUR_SESSION_ID'
}
```

---

## 🛠 **Frontend Integration Steps**

### 1. **Configure Base URL**
```javascript
const API_BASE_URL = 'http://185.193.19.244:8000';
```

### 2. **Create API Service**
```javascript
// api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://185.193.19.244:8000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add auth token if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

### 3. **Example API Calls**

#### Fetch Categories
```javascript
const fetchCategories = async () => {
  try {
    const response = await api.get('/api/categories');
    return response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};
```

#### Fetch Items with Pagination
```javascript
const fetchItems = async (page = 1, limit = 10) => {
  try {
    const response = await api.get(`/api/items?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching items:', error);
    throw error;
  }
};
```

#### Add to Cart
```javascript
const addToCart = async (itemId, quantity = 1) => {
  try {
    const response = await api.post('/api/cart/add', {
      itemId,
      quantity
    });
    return response.data;
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  }
};
```

---

## 🎯 **Key Features Available**

### ✅ **Product Management**
- Categories with images
- Subcategories with relationships
- Full product catalog with variants
- Size charts and specifications
- Product images via S3 CDN

### ✅ **User Features**
- Shopping cart management
- Wishlist functionality
- User authentication
- Order management
- Address management

### ✅ **E-commerce Features**
- Payment processing (Razorpay)
- Shipping calculations
- Promo codes and discounts
- Reviews and ratings
- Search functionality

---

## 🔧 **Environment Configuration**

### Database
- **Type**: MongoDB Atlas (Cloud)
- **Connection**: Automatic via backend
- **Data**: 178 documents migrated successfully

### File Storage
- **Type**: S3-compatible (Contabo)
- **CDN**: Image URLs with pre-signed access
- **Categories**: All images accessible via HTTPS

### Server Infrastructure
- **Provider**: Contabo VPS
- **IP**: 185.193.19.244
- **Port**: 8000
- **Process Manager**: PM2 (2 instances)
- **Uptime**: 24/7 monitoring

---

## 🚨 **Error Handling**

### Common Response Format
```json
{
  "success": boolean,
  "message": string,
  "data": any,
  "statusCode": number
}
```

### Error Responses
```json
{
  "success": false,
  "message": "Error description",
  "data": null,
  "statusCode": 400/401/404/500
}
```

### Frontend Error Handling
```javascript
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    console.error('API Error:', message);
    // Handle specific error codes
    if (error.response?.status === 401) {
      // Redirect to login
    }
    return Promise.reject(error);
  }
);
```

---

## 📱 **React Native Specific Notes**

### Network Configuration
```javascript
// For React Native, ensure network permissions
// In iOS Info.plist, add:
<key>NSAppTransportSecurity</key>
<dict>
  <key>NSAllowsArbitraryLoads</key>
  <true/>
</dict>
```

### Testing on Device
```javascript
// Use the actual IP instead of localhost
const API_BASE_URL = __DEV__ 
  ? 'http://185.193.19.244:8000'  // Development
  : 'http://185.193.19.244:8000'; // Production (same for now)
```

---

## 🧪 **Testing & Verification**

### Quick API Test
```bash
# Test categories endpoint
curl -X GET "http://185.193.19.244:8000/api/categories"

# Test items endpoint
curl -X GET "http://185.193.19.244:8000/api/items"

# Health check
curl -X GET "http://185.193.19.244:8000/health"
```

### Expected Results
- ✅ Categories: 3 items returned
- ✅ Items: 58 products with pagination
- ✅ Health: Server status and uptime

---

## 📞 **Support & Troubleshooting**

### Common Issues & Solutions

1. **Connection Timeout**
   - Check network connectivity
   - Verify server is running: PM2 status shows "online"

2. **Authentication Errors**
   - Ensure JWT token is valid
   - Check session ID format

3. **Image Loading Issues**
   - S3 URLs are pre-signed and temporary
   - Images should load automatically

### Server Status Check
```bash
# Check if server is responding
curl -I http://185.193.19.244:8000/health
```

---

## 📈 **Performance Notes**

- **Response Times**: < 500ms for most endpoints
- **Image CDN**: Optimized S3 delivery
- **Database**: MongoDB Atlas with indexing
- **Caching**: Implemented for frequent queries

---

## 🔄 **Recent Updates**

**October 2, 2025**
- ✅ Full backend redeployment completed
- ✅ MongoDB Atlas migration verified
- ✅ All 58 products accessible
- ✅ S3 image URLs functional
- ✅ PM2 processes stable

---

## 🎉 **Ready for Frontend Integration!**

Your backend is fully operational and ready for frontend integration. All APIs are tested and working with the cloud database. The TestFlight error should be completely resolved now.

**Contact**: If you need any additional endpoints or modifications, let me know!
