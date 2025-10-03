# React Native Team - Environment Setup Instructions

## Overview
This guide provides step-by-step instructions for the React Native team to implement environment configuration for easy switching between local development and production environments. React Native has specific considerations for environment variables and build configurations.

---

## 🎯 What You'll Achieve

After following this guide, your React Native app will:
- ✅ Automatically detect development vs production environment
- ✅ Use correct API URLs based on environment
- ✅ Have separate configurations for dev/staging/production
- ✅ Work seamlessly across iOS and Android
- ✅ Easy deployment with environment-specific builds
- ✅ Consistent environment management across the team

---

## 📁 File Structure You'll Create

```
your-react-native-project/
├── .env.development          # Development environment variables
├── .env.staging             # Staging environment variables  
├── .env.production          # Production environment variables
├── src/
│   ├── config/
│   │   └── environment.js   # Environment configuration manager
│   ├── services/
│   │   └── api.js          # API client configuration
│   └── utils/
│       └── logger.js       # Environment-aware logging
├── scripts/
│   ├── start-dev.sh        # Development start script
│   ├── build-ios-dev.sh    # iOS development build
│   ├── build-android-dev.sh # Android development build
│   ├── build-ios-prod.sh   # iOS production build
│   └── build-android-prod.sh # Android production build
└── package.json            # Updated with new scripts
```

---

## 📦 Step 1: Install Required Dependencies

```bash
# Install react-native-config for environment variables
npm install react-native-config

# For React Native 0.60+, run pod install for iOS
cd ios && pod install && cd ..

# For older versions, you might need to manually link
# react-native link react-native-config
```

---

## 🔧 Step 2: Create Environment Configuration Files

### Create `.env.development`

```env
# Development Environment Variables
API_BASE_URL=http://localhost:8000/api
API_TIMEOUT=30000
APP_ENV=development
APP_NAME=YourApp Dev
DEBUG_MODE=true

# Local development server (use your computer's IP for device testing)
LOCAL_SERVER_URL=http://192.168.1.100:8000/api

# Feature flags for development
ENABLE_DEBUGGING=true
ENABLE_FLIPPER=true
SHOW_DEV_MENU=true

# Analytics and crash reporting (dev keys)
ANALYTICS_ENABLED=false
CRASHLYTICS_ENABLED=false

# Push notifications (dev)
FCM_SENDER_ID=your_dev_sender_id
```

### Create `.env.staging`

```env
# Staging Environment Variables
API_BASE_URL=http://staging-server.com:8000/api
API_TIMEOUT=30000
APP_ENV=staging
APP_NAME=YourApp Staging
DEBUG_MODE=true

# Staging server
SERVER_URL=http://staging-server.com:8000/api

# Feature flags for staging
ENABLE_DEBUGGING=true
ENABLE_FLIPPER=false
SHOW_DEV_MENU=true

# Analytics and crash reporting (staging keys)
ANALYTICS_ENABLED=true
CRASHLYTICS_ENABLED=true

# Push notifications (staging)
FCM_SENDER_ID=your_staging_sender_id
```

### Create `.env.production`

```env
# Production Environment Variables
API_BASE_URL=http://185.193.19.244:8000/api
API_TIMEOUT=15000
APP_ENV=production
APP_NAME=YourApp
DEBUG_MODE=false

# Production server
SERVER_URL=http://185.193.19.244:8000/api

# Feature flags for production
ENABLE_DEBUGGING=false
ENABLE_FLIPPER=false
SHOW_DEV_MENU=false

# Analytics and crash reporting (production keys)
ANALYTICS_ENABLED=true
CRASHLYTICS_ENABLED=true

# Push notifications (production)
FCM_SENDER_ID=your_production_sender_id
```

> **⚠️ Important Notes:**
> - Replace `185.193.19.244:8000` with your actual production server URL
> - Replace `192.168.1.100` with your computer's actual IP address
> - Update all placeholder keys with your actual service keys
> - Never commit production keys to version control

---

## 📝 Step 3: Create Environment Configuration Manager

### Create `src/config/environment.js`

```javascript
import Config from 'react-native-config';
import { Platform } from 'react-native';

class EnvironmentConfig {
  constructor() {
    // Get environment from react-native-config
    this.env = Config.APP_ENV || 'development';
    this.isDevelopment = this.env === 'development';
    this.isStaging = this.env === 'staging';
    this.isProduction = this.env === 'production';
    
    // Initialize configuration
    this._initializeConfig();
  }

  _initializeConfig() {
    // API Configuration
    this.api = {
      baseUrl: Config.API_BASE_URL || 'http://localhost:8000/api',
      timeout: parseInt(Config.API_TIMEOUT) || 30000,
      serverUrl: Config.SERVER_URL || Config.API_BASE_URL,
    };

    // App Configuration
    this.app = {
      name: Config.APP_NAME || 'YourApp',
      environment: this.env,
      version: Config.APP_VERSION || '1.0.0',
      buildNumber: Config.APP_BUILD_NUMBER || '1',
    };

    // Debug Configuration
    this.debug = {
      enabled: Config.DEBUG_MODE === 'true',
      showDevMenu: Config.SHOW_DEV_MENU === 'true',
      enableFlipper: Config.ENABLE_FLIPPER === 'true',
      enableDebugging: Config.ENABLE_DEBUGGING === 'true',
    };

    // Services Configuration
    this.services = {
      analytics: {
        enabled: Config.ANALYTICS_ENABLED === 'true',
      },
      crashlytics: {
        enabled: Config.CRASHLYTICS_ENABLED === 'true',
      },
      notifications: {
        fcmSenderId: Config.FCM_SENDER_ID,
      },
    };

    // Platform-specific configurations
    this.platform = {
      isIOS: Platform.OS === 'ios',
      isAndroid: Platform.OS === 'android',
      os: Platform.OS,
      version: Platform.Version,
    };
  }

  // Get API URL with fallback for device testing
  getApiUrl() {
    if (this.isDevelopment && this.platform.isAndroid) {
      // Android emulator uses 10.0.2.2 to access host machine
      return this.api.baseUrl.replace('localhost', '10.0.2.2');
    }
    
    if (this.isDevelopment && Config.LOCAL_SERVER_URL) {
      // Use local server URL for device testing
      return Config.LOCAL_SERVER_URL;
    }
    
    return this.api.baseUrl;
  }

  // Logging helper
  log(message, data = null) {
    if (this.debug.enabled) {
      const timestamp = new Date().toISOString();
      const logMessage = `[${this.env.toUpperCase()}] ${timestamp}: ${message}`;
      
      if (data) {
        console.log(logMessage, data);
      } else {
        console.log(logMessage);
      }
    }
  }

  // Error logging helper
  logError(message, error = null) {
    if (this.debug.enabled || this.isProduction) {
      const timestamp = new Date().toISOString();
      const errorMessage = `[ERROR] [${this.env.toUpperCase()}] ${timestamp}: ${message}`;
      
      if (error) {
        console.error(errorMessage, error);
      } else {
        console.error(errorMessage);
      }
      
      // In production, you might want to send to crash reporting service
      if (this.isProduction && this.services.crashlytics.enabled) {
        // Example: crashlytics().recordError(error);
      }
    }
  }

  // Get configuration summary
  getConfigSummary() {
    return {
      environment: this.env,
      apiUrl: this.getApiUrl(),
      appName: this.app.name,
      platform: this.platform.os,
      debugMode: this.debug.enabled,
      version: this.app.version,
    };
  }
}

// Create singleton instance
const environmentConfig = new EnvironmentConfig();

export default environmentConfig;

// Export specific configurations for convenience
export const {
  api,
  app,
  debug,
  services,
  platform,
  isDevelopment,
  isStaging,
  isProduction,
} = environmentConfig;
```

---

## 🌐 Step 4: Create API Service

### Create `src/services/api.js`

```javascript
import environmentConfig from '../config/environment';

class ApiService {
  constructor() {
    this.baseUrl = environmentConfig.getApiUrl();
    this.timeout = environmentConfig.api.timeout;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config = {
      timeout: this.timeout,
      headers: {
        ...this.defaultHeaders,
        ...options.headers,
      },
      ...options,
    };

    // Add authentication token if available
    const token = await this.getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    environmentConfig.log(`API Request: ${config.method || 'GET'} ${url}`, config);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      environmentConfig.log(`API Response: ${response.status} ${config.method || 'GET'} ${url}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      environmentConfig.logError(`API Error: ${config.method || 'GET'} ${url}`, error);
      throw error;
    }
  }

  // GET request
  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    
    return this.request(url, {
      method: 'GET',
    });
  }

  // POST request
  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // PUT request
  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  // Upload file
  async upload(endpoint, file, additionalData = {}) {
    const formData = new FormData();
    formData.append('file', file);
    
    Object.keys(additionalData).forEach(key => {
      formData.append(key, additionalData[key]);
    });

    return this.request(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    });
  }

  // Get auth token (implement based on your auth system)
  async getAuthToken() {
    try {
      // Example using AsyncStorage
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      return await AsyncStorage.getItem('authToken');
    } catch (error) {
      environmentConfig.logError('Failed to get auth token', error);
      return null;
    }
  }

  // Set auth token
  async setAuthToken(token) {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('authToken', token);
    } catch (error) {
      environmentConfig.logError('Failed to set auth token', error);
    }
  }

  // Clear auth token
  async clearAuthToken() {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.removeItem('authToken');
    } catch (error) {
      environmentConfig.logError('Failed to clear auth token', error);
    }
  }
}

// Create singleton instance
const apiService = new ApiService();
export default apiService;

// Export specific methods for convenience
export const { get, post, put, delete: deleteRequest, upload } = apiService;
```

---

## 📱 Step 5: Update Package.json Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "start": "react-native start",
    "start:dev": "ENVFILE=.env.development react-native start",
    "start:staging": "ENVFILE=.env.staging react-native start",
    "start:prod": "ENVFILE=.env.production react-native start",
    
    "android": "react-native run-android",
    "android:dev": "ENVFILE=.env.development react-native run-android --variant=debug",
    "android:staging": "ENVFILE=.env.staging react-native run-android --variant=debug",
    "android:prod": "ENVFILE=.env.production react-native run-android --variant=release",
    
    "ios": "react-native run-ios",
    "ios:dev": "ENVFILE=.env.development react-native run-ios --configuration Debug",
    "ios:staging": "ENVFILE=.env.staging react-native run-ios --configuration Debug",
    "ios:prod": "ENVFILE=.env.production react-native run-ios --configuration Release",
    
    "build:android:dev": "cd android && ENVFILE=.env.development ./gradlew assembleDebug",
    "build:android:staging": "cd android && ENVFILE=.env.staging ./gradlew assembleDebug",
    "build:android:prod": "cd android && ENVFILE=.env.production ./gradlew assembleRelease",
    
    "build:ios:dev": "ENVFILE=.env.development react-native run-ios --configuration Debug",
    "build:ios:staging": "ENVFILE=.env.staging react-native run-ios --configuration Debug",
    "build:ios:prod": "ENVFILE=.env.production react-native run-ios --configuration Release"
  }
}
```

---

## 🚀 Step 6: Create Build Scripts

### Create `scripts/start-dev.sh`

```bash
#!/bin/bash

# React Native Development Start Script
echo "📱 Starting React Native in DEVELOPMENT mode..."
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check if .env.development exists
if [ ! -f ".env.development" ]; then
    echo -e "${YELLOW}⚠️  Creating .env.development file...${NC}"
    cat > .env.development << EOF
API_BASE_URL=http://localhost:8000/api
APP_ENV=development
APP_NAME=YourApp Dev
DEBUG_MODE=true
LOCAL_SERVER_URL=http://192.168.1.100:8000/api
ENABLE_DEBUGGING=true
ENABLE_FLIPPER=true
EOF
    echo -e "${GREEN}✅ .env.development created${NC}"
fi

echo -e "${BLUE}📋 Development Configuration:${NC}"
echo -e "  🌐 API URL: $(grep API_BASE_URL .env.development | cut -d '=' -f2)"
echo -e "  📱 App Name: $(grep APP_NAME .env.development | cut -d '=' -f2)"
echo -e "  🔧 Environment: Development"
echo -e "  📊 Debug Mode: Enabled"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
fi

# Install iOS pods if needed
if [ -d "ios" ] && [ ! -d "ios/Pods" ]; then
    echo -e "${YELLOW}🍎 Installing iOS pods...${NC}"
    cd ios && pod install && cd ..
fi

echo -e "${YELLOW}🚀 Starting Metro bundler...${NC}"
npm run start:dev
```

### Create `scripts/build-android-dev.sh`

```bash
#!/bin/bash

# Android Development Build Script
echo "🤖 Building Android app for DEVELOPMENT..."
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}📋 Android Development Build Configuration:${NC}"
echo -e "  🤖 Platform: Android"
echo -e "  🔧 Environment: Development"
echo -e "  📦 Build Type: Debug"
echo ""

# Clean previous builds
echo -e "${YELLOW}🧹 Cleaning previous builds...${NC}"
cd android && ./gradlew clean && cd ..

# Build for development
echo -e "${YELLOW}🔨 Building Android Debug APK...${NC}"
npm run build:android:dev

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Android development build completed successfully!${NC}"
    echo -e "${BLUE}📁 APK location: android/app/build/outputs/apk/debug/app-debug.apk${NC}"
    echo ""
    echo -e "${BLUE}📝 Next Steps:${NC}"
    echo -e "  1. Install APK on device: adb install android/app/build/outputs/apk/debug/app-debug.apk"
    echo -e "  2. Or run: npm run android:dev"
else
    echo -e "${RED}❌ Android build failed! Check errors above.${NC}"
    exit 1
fi
```

### Create `scripts/build-ios-dev.sh`

```bash
#!/bin/bash

# iOS Development Build Script
echo "🍎 Building iOS app for DEVELOPMENT..."
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}📋 iOS Development Build Configuration:${NC}"
echo -e "  🍎 Platform: iOS"
echo -e "  🔧 Environment: Development"
echo -e "  📦 Build Type: Debug"
echo ""

# Install pods if needed
if [ ! -d "ios/Pods" ]; then
    echo -e "${YELLOW}📦 Installing iOS pods...${NC}"
    cd ios && pod install && cd ..
fi

# Build for development
echo -e "${YELLOW}🔨 Building iOS Debug build...${NC}"
npm run build:ios:dev

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ iOS development build completed successfully!${NC}"
    echo ""
    echo -e "${BLUE}📝 Next Steps:${NC}"
    echo -e "  1. Open Xcode and run on device/simulator"
    echo -e "  2. Or run: npm run ios:dev"
else
    echo -e "${RED}❌ iOS build failed! Check errors above.${NC}"
    exit 1
fi
```

### Create Production Build Scripts

Create similar scripts for production (`build-android-prod.sh`, `build-ios-prod.sh`) but with:
- `ENVFILE=.env.production`
- `assembleRelease` for Android
- `Release` configuration for iOS
- Additional signing and optimization steps

---

## 📋 Step 7: Platform-Specific Configuration

### Android Configuration

#### Update `android/app/build.gradle`

```gradle
// Add this at the top with other imports
apply from: project(':react-native-config').projectDir.getPath() + "/dotenv.gradle"

android {
    compileSdkVersion rootProject.ext.compileSdkVersion

    defaultConfig {
        applicationId "com.yourcompany.yourapp"
        // ... other config
        
        // Add build config fields for environment variables
        resValue "string", "build_config_package", "com.yourcompany.yourapp"
    }

    buildTypes {
        debug {
            debuggable true
            // Development build config
        }
        
        release {
            minifyEnabled enableProguardInReleaseBuilds
            proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
            signingConfig signingConfigs.release
            // Production build config
        }
    }
}
```

### iOS Configuration

#### Update `ios/YourApp/Info.plist`

```xml
<dict>
    <!-- Other plist entries -->
    
    <!-- Environment-specific app name -->
    <key>CFBundleDisplayName</key>
    <string>$(APP_NAME)</string>
    
    <!-- Environment-specific bundle identifier -->
    <key>CFBundleIdentifier</key>
    <string>$(PRODUCT_BUNDLE_IDENTIFIER)</string>
</dict>
```

---

## 🧩 Step 8: Using Environment Config in Components

### Example: Environment-Aware Component

```jsx
// src/components/EnvironmentBanner.jsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import environmentConfig from '../config/environment';

const EnvironmentBanner = () => {
  // Only show banner in non-production environments
  if (environmentConfig.isProduction) {
    return null;
  }

  const bannerColor = environmentConfig.isDevelopment ? '#ff9800' : '#2196f3';
  const bannerText = environmentConfig.isDevelopment ? 'DEV MODE' : 'STAGING';

  return (
    <View style={[styles.banner, { backgroundColor: bannerColor }]}>
      <Text style={styles.bannerText}>
        {bannerText} - {environmentConfig.getApiUrl()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    padding: 8,
    alignItems: 'center',
  },
  bannerText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default EnvironmentBanner;
```

### Example: API Usage in Component

```jsx
// src/screens/LoginScreen.jsx
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, Alert } from 'react-native';
import apiService from '../services/api';
import environmentConfig from '../config/environment';

const LoginScreen = () => {
  const [phone, setPhone] = useState(environmentConfig.isDevelopment ? '7006114695' : '');
  const [password, setPassword] = useState(environmentConfig.isDevelopment ? 'R@2727thik' : '');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);
      
      const response = await apiService.post('/auth/admin/login', {
        phone,
        password,
      });

      if (response.success) {
        await apiService.setAuthToken(response.token);
        // Navigate to dashboard
        environmentConfig.log('Login successful', response);
      } else {
        Alert.alert('Login Failed', response.message || 'Invalid credentials');
      }
    } catch (error) {
      environmentConfig.logError('Login error', error);
      Alert.alert('Error', 'Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      {/* Show environment banner in dev/staging */}
      <EnvironmentBanner />
      
      <TextInput
        placeholder="Phone Number"
        value={phone}
        onChangeText={setPhone}
        style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
      />
      
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
      />
      
      <TouchableOpacity 
        onPress={handleLogin}
        disabled={loading}
        style={{ 
          backgroundColor: loading ? '#ccc' : '#2196f3', 
          padding: 15, 
          alignItems: 'center' 
        }}
      >
        <Text style={{ color: 'white' }}>
          {loading ? 'Logging in...' : 'Login'}
        </Text>
      </TouchableOpacity>
      
      {/* Show config info in development */}
      {environmentConfig.isDevelopment && (
        <View style={{ marginTop: 20, padding: 10, backgroundColor: '#f0f0f0' }}>
          <Text>🔧 Environment: {environmentConfig.app.environment}</Text>
          <Text>🌐 API URL: {environmentConfig.getApiUrl()}</Text>
          <Text>📱 Platform: {environmentConfig.platform.os}</Text>
        </View>
      )}
    </View>
  );
};
```

---

## 🔍 Step 9: Testing and Debugging

### Environment Test Screen

```jsx
// src/screens/EnvironmentTestScreen.jsx
import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import environmentConfig from '../config/environment';
import Config from 'react-native-config';

const EnvironmentTestScreen = () => {
  const configSummary = environmentConfig.getConfigSummary();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🔧 Environment Configuration Test</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Environment Config</Text>
        {Object.entries(configSummary).map(([key, value]) => (
          <Text key={key} style={styles.configItem}>
            <Text style={styles.configKey}>{key}:</Text> {String(value)}
          </Text>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Raw Environment Variables</Text>
        <Text style={styles.configItem}>
          <Text style={styles.configKey}>API_BASE_URL:</Text> {Config.API_BASE_URL}
        </Text>
        <Text style={styles.configItem}>
          <Text style={styles.configKey}>APP_ENV:</Text> {Config.APP_ENV}
        </Text>
        <Text style={styles.configItem}>
          <Text style={styles.configKey}>DEBUG_MODE:</Text> {Config.DEBUG_MODE}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Platform Info</Text>
        <Text style={styles.configItem}>
          <Text style={styles.configKey}>OS:</Text> {environmentConfig.platform.os}
        </Text>
        <Text style={styles.configItem}>
          <Text style={styles.configKey}>Version:</Text> {environmentConfig.platform.version}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  configItem: {
    fontSize: 14,
    marginBottom: 8,
    color: '#666',
  },
  configKey: {
    fontWeight: 'bold',
    color: '#333',
  },
});

export default EnvironmentTestScreen;
```

---

## 🚨 Common Issues and Solutions

### Issue 1: Environment Variables Not Loading
**Problem:** `Config.API_BASE_URL` returns undefined

**Solutions:**
- Ensure you have run `react-native link react-native-config` (for RN < 0.60)
- For RN 0.60+, run `cd ios && pod install`
- Restart Metro bundler and rebuild the app
- Check that ENVFILE is being passed correctly to scripts

### Issue 2: Android Build Issues
**Problem:** Build fails with environment variable errors

**Solutions:**
- Clean and rebuild: `cd android && ./gradlew clean && cd .. && npm run android:dev`
- Ensure `apply from: project(':react-native-config').projectDir.getPath() + "/dotenv.gradle"` is in build.gradle
- Check Android SDK and build tools are installed

### Issue 3: iOS Build Issues
**Problem:** iOS build fails or environment variables not available

**Solutions:**
- Run `cd ios && pod install` after installing react-native-config
- Clean iOS build: Product → Clean Build Folder in Xcode
- Ensure iOS deployment target is compatible

### Issue 4: Network Connectivity on Device
**Problem:** API calls fail on physical device but work on simulator

**Solutions:**
- Use your computer's IP address instead of localhost in LOCAL_SERVER_URL
- For Android, the configuration automatically handles emulator (10.0.2.2)
- Ensure your development server is accessible from the device network
- Check firewall settings on your development machine

### Issue 5: Metro Bundler Issues
**Problem:** Metro cache issues with environment switching

**Solutions:**
- Clear Metro cache: `npx react-native start --reset-cache`
- Delete node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear watchman: `watchman watch-del-all`

---

## 📋 Implementation Checklist

Use this checklist to ensure you've implemented everything correctly:

### Basic Setup
- [ ] Installed `react-native-config`
- [ ] Created `.env.development`, `.env.staging`, `.env.production` files
- [ ] Created `src/config/environment.js`
- [ ] Created `src/services/api.js`
- [ ] Updated `package.json` scripts

### Platform Configuration
- [ ] Updated `android/app/build.gradle` with dotenv.gradle
- [ ] Updated iOS `Info.plist` with environment variables
- [ ] Run `pod install` for iOS (if applicable)

### Testing
- [ ] Created environment test screen
- [ ] Tested development build works
- [ ] Tested production build works
- [ ] Verified API calls use correct URLs
- [ ] Tested on both iOS and Android
- [ ] Tested on physical devices

### Build Scripts
- [ ] Created build scripts in `scripts/` folder
- [ ] Made scripts executable (`chmod +x scripts/*.sh`)
- [ ] Tested development build scripts
- [ ] Tested production build scripts

---

## 🎯 Team Workflow

### Daily Development Workflow
1. Use `npm run start:dev` and `npm run android:dev` or `npm run ios:dev`
2. Environment automatically uses development configuration
3. API calls go to `localhost:8000/api` (or your local server)
4. Debug logging is enabled
5. Development features (Flipper, dev menu) are available

### Staging/Testing Workflow
1. Use `npm run start:staging` and `npm run android:staging` or `npm run ios:staging`
2. Environment uses staging server configuration
3. Some debugging features enabled for testing
4. Analytics and crash reporting enabled for testing

### Production Release Workflow
1. Update `.env.production` with actual production values
2. Use `npm run build:android:prod` or `npm run build:ios:prod`
3. Environment automatically uses production configuration
4. Debug features disabled
5. Full analytics and crash reporting enabled
6. Optimized and minified builds

---

## 🔐 Security Best Practices

1. **Environment Variables Security:**
   - Never commit `.env` files with sensitive data
   - Use different API keys for each environment
   - Keep production keys in secure CI/CD environment variables

2. **Code Security:**
   - Remove debug code and console logs in production builds
   - Use ProGuard/R8 for Android release builds
   - Enable bitcode and app thinning for iOS

3. **Network Security:**
   - Use HTTPS in production
   - Implement certificate pinning for production API calls
   - Add network security config for Android

4. **Build Security:**
   - Sign release builds with proper certificates
   - Use different bundle identifiers for different environments
   - Implement app integrity checks

---

## 📞 Support and Debugging

### Debug Information to Collect

When reporting issues, include:
1. **Environment:** Which .env file you're using
2. **Platform:** iOS/Android, simulator/device
3. **React Native version:** `react-native --version`
4. **Error logs:** From Metro bundler and native logs
5. **Network logs:** From React Native debugger or Flipper

### Useful Debug Commands

```bash
# Check React Native environment
npx react-native info

# Check environment variables are loaded
npx react-native log-android  # For Android logs
npx react-native log-ios      # For iOS logs

# Reset Metro cache
npx react-native start --reset-cache

# Clean builds
cd android && ./gradlew clean && cd ..  # Android
rm -rf ios/build                        # iOS
```

### Testing API Connectivity

Add this to your test screen to verify API connectivity:

```jsx
const testApiConnection = async () => {
  try {
    const response = await fetch(environmentConfig.getApiUrl() + '/health');
    const data = await response.json();
    Alert.alert('API Test', `✅ Connected: ${JSON.stringify(data)}`);
  } catch (error) {
    Alert.alert('API Test', `❌ Failed: ${error.message}`);
  }
};
```

---

**Happy React Native Development! 📱🚀**

*This configuration system will streamline your development workflow and make deployments across different environments much more reliable.*
