# 📱 Frontend Team: TestFlight API Connection Fix

## 🚨 **Issue Summary**

Your React Native app shows "Unable to load latest categories. Showing cached categories." in TestFlight because it's trying to connect to `localhost`, which doesn't exist on physical devices.

**✅ Backend Status: FIXED AND RUNNING**
- Server: `http://185.193.19.244:8080`
- All APIs working and returning JSON data
- Database connected and operational

## 🎯 **What You Need to Do**

### **Step 1: Locate Your API Configuration**

Find your API configuration file. It's usually in one of these locations:
- `src/config/api.js`
- `src/services/api.js` 
- `src/utils/api.js`
- `config/environment.js`
- `constants/api.js`

Look for something like:
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
// OR
const baseURL = 'http://localhost:8080/api';
// OR  
baseURL: 'http://localhost:8080/api'
```

### **Step 2: Update API Configuration**

Replace the localhost configuration with environment-based configuration:

```javascript
// ✅ CORRECT: Environment-based API configuration
const getApiBaseUrl = () => {
  if (__DEV__) {
    // Development: Works in iOS Simulator & Android Emulator
    return 'http://localhost:8080/api';
  } else {
    // Production: Works on physical devices & TestFlight
    return 'http://185.193.19.244:8080/api';
  }
};

export const API_BASE_URL = getApiBaseUrl();
```

**Alternative format if using Axios:**
```javascript
import axios from 'axios';

const API = axios.create({
  baseURL: __DEV__ 
    ? 'http://localhost:8080/api'        // Development
    : 'http://185.193.19.244:8080/api',  // Production
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default API;
```

### **Step 3: Verify All API Calls**

Make sure all your API calls use the configured base URL. Check these files:
- Category fetching functions
- Product/Item fetching functions  
- Authentication functions
- Any direct API calls

**❌ Don't do this:**
```javascript
fetch('http://localhost:8080/api/categories')  // Hard-coded localhost
```

**✅ Do this instead:**
```javascript
fetch(`${API_BASE_URL}/categories`)  // Uses configured base URL
// OR
API.get('/categories')  // If using Axios instance
```

### **Step 4: Test in Development**

Before building for TestFlight:
1. Test in iOS Simulator - should work with `localhost`
2. Test on physical device with debugging - should work with production IP
3. Verify categories load correctly in both environments

### **Step 5: Build and Deploy**

1. **Clean your build:**
   ```bash
   # React Native CLI
   npx react-native start --reset-cache
   
   # Expo
   expo start --clear
   ```

2. **Build for iOS:**
   ```bash
   # React Native CLI
   cd ios && xcodebuild clean && cd ..
   npx react-native run-ios --configuration Release
   
   # Expo
   expo build:ios
   ```

3. **Upload to TestFlight:**
   - Build archive in Xcode
   - Upload to App Store Connect
   - Submit for TestFlight review

## 🔍 **Testing Checklist**

Before submitting to TestFlight, verify:
- [ ] App works in iOS Simulator (development mode)
- [ ] App works on physical device with development build
- [ ] Categories load without "cached data" message
- [ ] All API endpoints respond (not showing HTML errors)
- [ ] Authentication works if implemented
- [ ] Search functionality works
- [ ] Product listings display correctly

## 🛠️ **Troubleshooting**

### **If categories still don't load:**

1. **Check network permissions** (iOS):
   ```xml
   <!-- Info.plist -->
   <key>NSAppTransportSecurity</key>
   <dict>
     <key>NSAllowsArbitraryLoads</key>
     <true/>
   </dict>
   ```

2. **Test API directly:**
   Open Safari on your device and go to:
   - `http://185.193.19.244:8080/api/health`
   - `http://185.193.19.244:8080/api/categories`
   
   Both should return JSON, not HTML.

3. **Check console logs:**
   - In development: Check Metro bundler console
   - In Xcode: Check device console for network errors

### **If you see HTML instead of JSON:**

The API might be blocked by a proxy. Try these alternative URLs:
- `http://185.193.19.244:3001/api` 
- `http://185.193.19.244:8081/api`

### **Common Errors & Solutions:**

**Error: "Network request failed"**
- Solution: Check internet connection and API URL

**Error: "Unable to resolve host"**  
- Solution: Verify the IP address `185.193.19.244` is correct

**Error: Still showing cached data**
- Solution: Clear app data/cache and rebuild

## 📋 **Code Examples**

### **Complete API Configuration Example:**

```javascript
// src/config/api.js
import axios from 'axios';

// Environment-based configuration
const config = {
  development: {
    baseURL: 'http://localhost:8080/api',
    timeout: 5000,
  },
  production: {
    baseURL: 'http://185.193.19.244:8080/api', 
    timeout: 10000,
  }
};

const currentConfig = __DEV__ ? config.development : config.production;

// Create axios instance
const API = axios.create({
  baseURL: currentConfig.baseURL,
  timeout: currentConfig.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth tokens
API.interceptors.request.use(
  (config) => {
    const token = getAuthToken(); // Your token retrieval function
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      clearAuthToken();
    }
    return Promise.reject(error);
  }
);

export default API;
```

### **Category Service Example:**

```javascript
// src/services/categoryService.js
import API from '../config/api';

export const categoryService = {
  // Get all categories
  getCategories: async () => {
    try {
      const response = await API.get('/categories');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      throw error;
    }
  },

  // Get subcategories by category ID
  getSubCategories: async (categoryId) => {
    try {
      const response = await API.get(`/subcategories/category/${categoryId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch subcategories:', error);
      throw error;
    }
  },
};
```

## 🚀 **Final Steps Summary**

1. ✅ **Update API configuration** with production IP
2. ✅ **Test on simulator** (should use localhost)
3. ✅ **Test on device** (should use production IP)  
4. ✅ **Build and upload** to TestFlight
5. ✅ **Verify** categories load in TestFlight

## 📞 **Need Help?**

If you encounter issues:
1. Check the console logs for specific error messages
2. Test the API URLs directly in a browser
3. Verify the backend is running (it should be!)
4. Contact the backend team if API returns HTML instead of JSON

**The backend is ready and waiting for your connection!** 🎯
