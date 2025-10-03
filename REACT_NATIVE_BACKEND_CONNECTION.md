# React Native App Backend Connection Guide

## 🚨 **CRITICAL NETWORK SETUP FOR REACT NATIVE**

**The React Native app CANNOT connect to `localhost` - it needs your computer's IP address!**

## 🌐 **Backend Configuration Overview**

**Current Backend Setup:**
- **Server**: Running on `http://localhost:8001` (Backend only)
- **React Native URL**: `http://YOUR_IP_ADDRESS:8001/api` (Required!)
- **Production URL**: `https://yoraa.in.net/api` (Production)
- **Database**: `yoraa1` (Local MongoDB)
- **Authentication**: JWT + Firebase Phone Auth
- **Admin Phone**: `8717000084` (Updated)

## 🔧 **STEP 1: Get Your Computer's IP Address**

### Find Your IP Address:

**On macOS/Linux:**
```bash
# Get your IP address
ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}'
```

**On Windows:**
```bash
ipconfig | findstr "IPv4"
```

**Example IP addresses:**
- WiFi: `192.168.1.XXX`
- Ethernet: `192.168.0.XXX` 
- Corporate: `10.0.0.XXX`

⚠️ **IMPORTANT**: Replace `YOUR_IP_ADDRESS` with your actual IP in all examples below!

## 📱 **React Native Setup Requirements**

### 1. **Install Required Dependencies**

```bash
# Navigation (if not already installed)
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context

# HTTP Client
npm install axios

# Authentication & Storage
npm install @react-native-async-storage/async-storage
npm install react-native-keychain

# Firebase (for phone authentication)
npm install @react-native-firebase/app @react-native-firebase/auth

# Network state detection
npm install @react-native-netinfo/netinfo

# Image handling (if needed)
npm install react-native-image-picker
```

### 2. **iOS Additional Setup (if targeting iOS)**
```bash
cd ios && pod install && cd ..
```

## 🔧 **API Configuration Setup**

### Create `src/config/apiConfig.js`

```javascript
import NetInfo from '@react-native-netinfo/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Environment Configuration
const ENV_CONFIG = {
  development: {
    // ⚠️ CRITICAL: Replace 192.168.1.53 with YOUR computer's IP address
    API_BASE_URL: 'http://192.168.1.53:8001/api', // CHANGE THIS IP!
    WS_URL: 'ws://192.168.1.53:8001',
    ENVIRONMENT: 'development'
  },
  production: {
    API_BASE_URL: 'https://yoraa.in.net/api', 
    WS_URL: 'wss://yoraa.in.net',
    ENVIRONMENT: 'production'
  }
};

// 🔧 NETWORK CONFIGURATION FOR DIFFERENT PLATFORMS
const getNetworkConfig = () => {
  const YOUR_IP = '192.168.1.53'; // ⚠️ CHANGE THIS TO YOUR IP!
  
  return {
    // For React Native (Physical devices and emulators)
    API_BASE_URL: `http://${YOUR_IP}:8001/api`,
    
    // Alternative for Android emulator (if IP doesn't work)
    ANDROID_EMULATOR_URL: 'http://10.0.2.2:8001/api',
    
    // For iOS Simulator (if IP doesn't work)
    IOS_SIMULATOR_URL: `http://localhost:8001/api`
  };
};

// Auto-detect environment or set manually
const CURRENT_ENV = __DEV__ ? 'development' : 'production';
const CONFIG = ENV_CONFIG[CURRENT_ENV];

// Export configuration
export const API_CONFIG = {
  ...CONFIG,
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};

// Network detection utility
export const checkNetworkConnection = async () => {
  try {
    const netInfo = await NetInfo.fetch();
    return netInfo.isConnected && netInfo.isInternetReachable;
  } catch (error) {
    console.warn('Network check failed:', error);
    return false;
  }
};

// Token management
export const TokenManager = {
  async setToken(token) {
    try {
      await AsyncStorage.setItem('auth_token', token);
      return true;
    } catch (error) {
      console.error('Error saving token:', error);
      return false;
    }
  },

  async getToken() {
    try {
      return await AsyncStorage.getItem('auth_token');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  },

  async removeToken() {
    try {
      await AsyncStorage.removeItem('auth_token');
      return true;
    } catch (error) {
      console.error('Error removing token:', error);
      return false;
    }
  }
};

console.log(`🔧 API Config loaded: ${CONFIG.ENVIRONMENT} mode`);
console.log(`📡 Backend URL: ${CONFIG.API_BASE_URL}`);
```

### Create `src/services/apiService.js`

```javascript
import axios from 'axios';
import { API_CONFIG, TokenManager, checkNetworkConnection } from '../config/apiConfig';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_CONFIG.API_BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS
});

// Request interceptor - Add auth token
apiClient.interceptors.request.use(
  async (config) => {
    // Check network connection
    const isConnected = await checkNetworkConnection();
    if (!isConnected) {
      throw new Error('No internet connection');
    }

    // Add auth token if available
    const token = await TokenManager.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log(`📡 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle common errors
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    console.error(`❌ API Error: ${error.response?.status} ${error.config?.url}`, error.response?.data);
    
    // Handle 401 - Unauthorized
    if (error.response?.status === 401) {
      await TokenManager.removeToken();
      // Navigate to login screen
      // NavigationService.navigate('Login');
    }

    return Promise.reject(error);
  }
);

// API Service Methods
export const ApiService = {
  // Health check
  async healthCheck() {
    try {
      const response = await apiClient.get('/health');
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Authentication
  async sendOTP(phoneNumber) {
    try {
      const response = await apiClient.post('/auth/send-otp', { phoneNumber });
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  async verifyFirebaseOTP(idToken, phoneNumber) {
    try {
      const response = await apiClient.post('/auth/verify-firebase-otp', { 
        idToken, 
        phoneNumber 
      });
      
      // Save token if login successful
      if (response.data.token) {
        await TokenManager.setToken(response.data.token);
      }
      
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  async login(phoneNumber, password) {
    try {
      const response = await apiClient.post('/auth/login', { 
        phoneNumber, 
        password 
      });
      
      // Save token if login successful
      if (response.data.token) {
        await TokenManager.setToken(response.data.token);
      }
      
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  // Categories
  async getCategories() {
    try {
      const response = await apiClient.get('/categories');
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  async createCategory(categoryData) {
    try {
      const response = await apiClient.post('/categories', categoryData);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  // Subcategories
  async getSubcategories() {
    try {
      const response = await apiClient.get('/subcategories');
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  // Products (add as needed)
  async getProducts(filters = {}) {
    try {
      const params = new URLSearchParams(filters).toString();
      const response = await apiClient.get(`/products?${params}`);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  // File upload helper
  async uploadFile(file, endpoint) {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        type: file.type,
        name: file.fileName || 'upload.jpg'
      });

      const response = await apiClient.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  }
};

export default ApiService;
```

## 🔐 **Firebase Authentication Setup**

### Create `src/services/firebaseAuthService.js`

```javascript
import auth from '@react-native-firebase/auth';
import { ApiService } from './apiService';

export class FirebaseAuthService {
  constructor() {
    this.recaptchaVerifier = null;
  }

  // Send OTP using Firebase
  async sendOTP(phoneNumber) {
    try {
      console.log(`📱 Sending OTP to: ${phoneNumber}`);
      
      // Format phone number (ensure it starts with +)
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      
      // Send OTP via Firebase
      const confirmation = await auth().signInWithPhoneNumber(formattedPhone);
      
      console.log('✅ OTP sent successfully');
      return { 
        success: true, 
        confirmation,
        message: 'OTP sent successfully'
      };
    } catch (error) {
      console.error('❌ Error sending OTP:', error);
      return {
        success: false,
        error: error.message || 'Failed to send OTP'
      };
    }
  }

  // Verify OTP and get Firebase ID token
  async verifyOTP(confirmation, otp) {
    try {
      console.log(`🔐 Verifying OTP: ${otp}`);
      
      // Confirm the OTP
      const userCredential = await confirmation.confirm(otp);
      const user = userCredential.user;
      
      // Get Firebase ID token
      const idToken = await user.getIdToken();
      
      console.log('✅ Firebase OTP verified successfully');
      
      // Verify with backend
      const phoneNumber = user.phoneNumber;
      const backendResponse = await ApiService.verifyFirebaseOTP(idToken, phoneNumber);
      
      if (backendResponse.success) {
        console.log('✅ Backend verification successful');
        return {
          success: true,
          user: backendResponse.data.user,
          token: backendResponse.data.token,
          message: 'Authentication successful'
        };
      } else {
        throw new Error(backendResponse.error);
      }
      
    } catch (error) {
      console.error('❌ Error verifying OTP:', error);
      return {
        success: false,
        error: error.message || 'Invalid OTP'
      };
    }
  }

  // Sign out
  async signOut() {
    try {
      await auth().signOut();
      await TokenManager.removeToken();
      console.log('✅ User signed out successfully');
      return { success: true };
    } catch (error) {
      console.error('❌ Error signing out:', error);
      return { success: false, error: error.message };
    }
  }

  // Get current user
  getCurrentUser() {
    return auth().currentUser;
  }

  // Listen to auth state changes
  onAuthStateChanged(callback) {
    return auth().onAuthStateChanged(callback);
  }
}

export default new FirebaseAuthService();
```

## 📱 **React Native Component Examples**

### Authentication Screen Example

```javascript
// src/screens/LoginScreen.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Alert,
  StyleSheet,
  ActivityIndicator 
} from 'react-native';
import FirebaseAuthService from '../services/firebaseAuthService';

const LoginScreen = ({ navigation }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [loading, setLoading] = useState(false);

  const sendOTP = async () => {
    if (!phoneNumber) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    setLoading(true);
    const result = await FirebaseAuthService.sendOTP(phoneNumber);
    setLoading(false);

    if (result.success) {
      setConfirmation(result.confirmation);
      Alert.alert('Success', 'OTP sent successfully');
    } else {
      Alert.alert('Error', result.error);
    }
  };

  const verifyOTP = async () => {
    if (!otp || !confirmation) {
      Alert.alert('Error', 'Please enter the OTP');
      return;
    }

    setLoading(true);
    const result = await FirebaseAuthService.verifyOTP(confirmation, otp);
    setLoading(false);

    if (result.success) {
      Alert.alert('Success', 'Login successful');
      navigation.replace('Home'); // Navigate to main app
    } else {
      Alert.alert('Error', result.error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login with Phone</Text>
      
      {!confirmation ? (
        <View>
          <TextInput
            style={styles.input}
            placeholder="Enter phone number (e.g., 8717000084)"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />
          <TouchableOpacity 
            style={styles.button} 
            onPress={sendOTP}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>Send OTP</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View>
          <Text style={styles.subtitle}>Enter the OTP sent to {phoneNumber}</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter OTP"
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            maxLength={6}
          />
          <TouchableOpacity 
            style={styles.button} 
            onPress={verifyOTP}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>Verify OTP</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    color: '#666',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    marginBottom: 20,
    borderRadius: 8,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
```

### Categories List Example

```javascript
// src/screens/CategoriesScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Image, 
  TouchableOpacity, 
  StyleSheet,
  RefreshControl,
  ActivityIndicator 
} from 'react-native';
import { ApiService } from '../services/apiService';

const CategoriesScreen = ({ navigation }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCategories = async () => {
    try {
      const result = await ApiService.getCategories();
      if (result.success) {
        setCategories(result.data);
      } else {
        console.error('Error fetching categories:', result.error);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCategories();
  };

  const renderCategory = ({ item }) => (
    <TouchableOpacity 
      style={styles.categoryCard}
      onPress={() => navigation.navigate('Products', { categoryId: item._id })}
    >
      <Image 
        source={{ uri: item.imageUrl || 'https://via.placeholder.com/100' }}
        style={styles.categoryImage}
      />
      <View style={styles.categoryInfo}>
        <Text style={styles.categoryName}>{item.name}</Text>
        <Text style={styles.categoryDescription}>{item.description}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading categories...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        renderItem={renderCategory}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  categoryCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  categoryImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  categoryInfo: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  categoryDescription: {
    fontSize: 14,
    color: '#666',
  },
});

export default CategoriesScreen;
```

## 🔧 **Environment Configuration**

### Create `.env` file in React Native project root

```bash
# Development Environment
API_BASE_URL=http://localhost:8001/api
WS_URL=ws://localhost:8001
ENVIRONMENT=development

# Firebase Configuration  
FIREBASE_API_KEY=AIzaSyCIYkTNzIrk_RugNOybriphlQ8aVTJ-KD8
FIREBASE_AUTH_DOMAIN=yoraa-android-ios.firebaseapp.com
FIREBASE_PROJECT_ID=yoraa-android-ios

# Production URLs (for production builds)
PROD_API_BASE_URL=https://yoraa.in.net/api
PROD_WS_URL=wss://yoraa.in.net
```

## 📱 **Testing & Development**

### Network Configuration for Development

#### ⚠️ CRITICAL NETWORK SETUP FOR REACT NATIVE

**The key issue from your logs**: Your app is trying to connect to wrong URLs:
- ❌ `http://localhost:3001/api` (Wrong port + localhost won't work)
- ❌ `http://localhost:8080/api` (Wrong port)  
- ✅ `http://YOUR_IP:8001/api` (Correct format)

```javascript
import { Platform } from 'react-native';

// 🔧 STEP 1: Get your IP address first!
const YOUR_COMPUTER_IP = '192.168.1.53'; // ⚠️ REPLACE THIS!

// 🔧 STEP 2: Use correct URL based on device type
const getApiBaseUrl = () => {
  // For physical devices (iPhone/Android phones)
  if (__DEV__) {
    return `http://${YOUR_COMPUTER_IP}:8001/api`;
  }
  
  // For production
  return 'https://yoraa.in.net/api';
};

// Alternative configuration if IP doesn't work:
const FALLBACK_CONFIG = {
  // Android emulator special IP
  ANDROID_EMULATOR: 'http://10.0.2.2:8001/api',
  
  // iOS simulator (can use localhost)
  IOS_SIMULATOR: 'http://localhost:8001/api',
  
  // Physical devices (must use computer IP)
  PHYSICAL_DEVICE: `http://${YOUR_COMPUTER_IP}:8001/api`
};
```

#### How to Get Your IP Address:

```bash
# Run this command on your Mac:
ifconfig | grep "inet " | grep -v 127.0.0.1

# Look for something like:
# inet 192.168.1.53 netmask 0xffffff00 broadcast 192.168.1.255
#      ^^^^^^^^^^^^ This is your IP!
```

### Testing Checklist

```javascript
// src/utils/testConnection.js
import { ApiService } from '../services/apiService';

export const testBackendConnection = async () => {
  console.log('🧪 Testing backend connection...');
  
  // 1. Health check
  const health = await ApiService.healthCheck();
  console.log('Health check:', health);
  
  // 2. Categories fetch
  const categories = await ApiService.getCategories();
  console.log('Categories fetch:', categories);
  
  // 3. Network check
  const networkStatus = await checkNetworkConnection();
  console.log('Network status:', networkStatus);
  
  return {
    health: health.success,
    categories: categories.success,
    network: networkStatus
  };
};
```

## 🚀 **Quick Start Commands**

### 1. Start Backend (Terminal 1)
```bash
cd /Users/rithikmahajan/Desktop/sep-30-admin-backend
PORT=8001 MONGO_URI="mongodb://localhost:27017/yoraa1" npm start
```

### 2. Start React Native Metro (Terminal 2)
```bash
cd YourReactNativeProject
npx react-native start
```

### 3. Run on Device/Emulator (Terminal 3)
```bash
# Android
npx react-native run-android

# iOS  
npx react-native run-ios
```

## 🔍 **Troubleshooting**

### Common Issues:

#### 1. Connection Refused
**Problem**: Can't connect to backend  
**Solution**: 
- Check if backend is running on port 8001
- Use correct IP address for physical devices
- Ensure firewall allows connections

#### 2. Firebase Authentication Errors
**Problem**: OTP not sending/verifying  
**Solution**:
- Check Firebase Console configuration
- Verify test phone numbers
- Ensure proper Firebase project setup

#### 3. Network Timeout
**Problem**: API calls timing out  
**Solution**:
- Increase timeout in apiConfig.js
- Check network connectivity
- Verify backend health endpoint

### Debug Commands:

```bash
# Test backend health
curl http://localhost:8001/api/health

# Test categories API
curl http://localhost:8001/api/categories

# Check MongoDB connection
mongosh yoraa1 --eval "db.categories.countDocuments()"
```

## 🎯 **Integration Summary**

Your React Native app will now be able to:

✅ **Authenticate** users via Firebase phone auth  
✅ **Connect** to your local backend (yoraa1 database)  
✅ **Fetch** categories and subcategories dynamically  
✅ **Handle** network connectivity and offline scenarios  
✅ **Manage** JWT tokens securely  
✅ **Switch** between development and production environments  

**Backend Status**: Running on `http://localhost:8001` with yoraa1 database  
**Frontend Admin**: Available at `http://localhost:3002`  
**React Native**: Ready to connect using the provided configuration  

The React Native app is now fully configured to work with your backend! 🎉
