# Universal Environment Configuration Setup Guide

## 🌍 Overview
This comprehensive guide enables any development team to implement a robust environment configuration system for easy switching between development, staging, and production environments. Choose the section that matches your technology stack.

---

## 🎯 What You'll Achieve

After following this guide, your project will have:
- ✅ **Automatic environment detection** (development/staging/production)
- ✅ **Environment-specific configurations** (API URLs, keys, settings)
- ✅ **Easy deployment switching** with simple commands
- ✅ **Consistent team workflow** across all developers
- ✅ **Secure credential management** for different environments
- ✅ **Automated setup scripts** for quick onboarding

---

## 📋 Choose Your Technology Stack

| Technology | Section | Use Case |
|------------|---------|----------|
| **Node.js Backend** | [🔧 Backend Setup](#-backend-nodejs-setup) | Express, Fastify, NestJS, API servers |
| **React Web Frontend** | [🌐 Frontend Web Setup](#-frontend-web-react-setup) | React, Vue, Angular, Vite, Webpack |
| **React Native Mobile** | [📱 Mobile Setup](#-mobile-react-native-setup) | iOS/Android apps, Expo, bare React Native |
| **Full Stack** | [🔄 Complete Setup](#-complete-full-stack-setup) | All of the above |

---

## 🔧 Backend (Node.js) Setup

### 📁 File Structure
```
your-backend-project/
├── .env.development          # Development environment
├── .env.staging             # Staging environment  
├── .env.production          # Production environment
├── src/
│   └── config/
│       └── environment.js   # Environment manager
├── start-dev.sh             # Development script
├── start-prod.sh            # Production script
└── package.json             # Updated scripts
```

### Step 1: Install Dependencies
```bash
npm install dotenv
```

### Step 2: Create Environment Files

#### `.env.development`
```env
# Development Environment
NODE_ENV=development
PORT=8000
HOST=0.0.0.0

# Database
MONGO_URI=mongodb://localhost:27017/yourapp

# API Configuration
API_BASE_URL=http://localhost:8000/api
FRONTEND_URL=http://localhost:3001

# Security
JWT_SECRET=development-secret-key
JWT_EXPIRES_IN=7d

# External Services (Development keys)
# AWS_ACCESS_KEY_ID=dev_key
# STRIPE_SECRET_KEY=sk_test_...
```

#### `.env.production`
```env
# Production Environment
NODE_ENV=production
PORT=8000
HOST=0.0.0.0

# Database (UPDATE WITH YOUR PRODUCTION DB)
MONGO_URI=mongodb://your-production-server:27017/yourapp

# API Configuration (UPDATE WITH YOUR PRODUCTION DOMAIN)
API_BASE_URL=https://api.yourdomain.com/api
FRONTEND_URL=https://yourdomain.com

# Security (CHANGE IN PRODUCTION)
JWT_SECRET=super-secure-production-secret-change-this
JWT_EXPIRES_IN=7d

# External Services (Production keys)
# AWS_ACCESS_KEY_ID=prod_key
# STRIPE_SECRET_KEY=sk_live_...
```

### Step 3: Create Environment Configuration Manager

Create `src/config/environment.js`:

```javascript
const path = require('path');

// Load environment based on NODE_ENV
const environment = process.env.NODE_ENV || 'development';

// Load the appropriate .env file
require('dotenv').config({ 
    path: path.resolve(process.cwd(), `.env.${environment}`) 
});

// Also load default .env if exists
require('dotenv').config();

class EnvironmentConfig {
    constructor() {
        this.environment = environment;
        console.log(`🔧 Environment: ${this.environment}`);
    }

    // Server Configuration
    get server() {
        return {
            port: parseInt(process.env.PORT) || 8000,
            host: process.env.HOST || '0.0.0.0',
            environment: this.environment,
            isDevelopment: this.environment === 'development',
            isProduction: this.environment === 'production'
        };
    }

    // Database Configuration
    get database() {
        return {
            uri: process.env.MONGO_URI || 'mongodb://localhost:27017/yourapp'
        };
    }

    // API Configuration
    get api() {
        return {
            baseUrl: process.env.API_BASE_URL || `http://localhost:${this.server.port}/api`,
            frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3001'
        };
    }

    // Security Configuration
    get security() {
        return {
            jwtSecret: process.env.JWT_SECRET || 'default-secret-change-in-production',
            jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d'
        };
    }

    // CORS Configuration
    get cors() {
        const developmentOrigins = [
            'http://localhost:3000', 'http://localhost:3001', 
            'http://127.0.0.1:3000', 'http://127.0.0.1:3001'
        ];

        const productionOrigins = [
            this.api.frontendUrl
        ];

        return {
            origin: this.environment === 'development' 
                ? developmentOrigins 
                : productionOrigins,
            credentials: true
        };
    }

    // Validation
    validate() {
        const requiredVars = this.environment === 'production' 
            ? ['MONGO_URI', 'JWT_SECRET'] 
            : [];
        
        const missing = requiredVars.filter(varName => !process.env[varName]);
        
        if (missing.length > 0) {
            throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
        }

        console.log(`✅ Environment configuration loaded successfully`);
        console.log(`📊 Database: ${this.database.uri.includes('localhost') ? 'Local' : 'Remote'}`);
        console.log(`🌐 API URL: ${this.api.baseUrl}`);
    }
}

module.exports = new EnvironmentConfig();
```

### Step 4: Update Main Server File

In your main server file (e.g., `index.js`, `server.js`, `app.js`):

```javascript
// Load environment configuration first
const config = require('./src/config/environment');

// Validate environment
config.validate();

// Use configuration
app.listen(config.server.port, config.server.host, () => {
    console.log(`🚀 Server running on ${config.api.baseUrl}`);
    console.log(`🌐 Environment: ${config.server.environment}`);
});
```

### Step 5: Add NPM Scripts

Update your `package.json`:

```json
{
  "scripts": {
    "start": "node index.js",
    "dev": "NODE_ENV=development nodemon index.js",
    "prod": "NODE_ENV=production node index.js",
    "start:dev": "NODE_ENV=development nodemon index.js",
    "start:prod": "NODE_ENV=production node index.js"
  }
}
```

### Step 6: Create Start Scripts

#### `start-dev.sh`
```bash
#!/bin/bash
echo "🔧 Starting Backend in DEVELOPMENT mode..."

# Create .env.development if it doesn't exist
if [ ! -f ".env.development" ]; then
    echo "Creating .env.development..."
    # Add your default development environment variables here
fi

echo "📋 Configuration: Development"
echo "🌐 API URL: http://localhost:8000/api"
echo "📊 Database: Local"

NODE_ENV=development npm run dev
```

#### `start-prod.sh`
```bash
#!/bin/bash
echo "🚀 Starting Backend in PRODUCTION mode..."

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    echo "❌ .env.production file not found!"
    echo "Please create it with your production configuration."
    exit 1
fi

echo "📋 Configuration: Production"
NODE_ENV=production npm run prod
```

Make scripts executable:
```bash
chmod +x start-dev.sh start-prod.sh
```

---

## 🌐 Frontend Web (React) Setup

### 📁 File Structure
```
your-frontend-project/
├── .env.development          # Development environment
├── .env.production          # Production environment
├── src/
│   ├── config/
│   │   └── environment.js   # Environment manager
│   └── services/
│       └── api.js          # API client
├── start-dev.sh             # Development script
├── build-prod.sh           # Production build script
└── package.json            # Updated scripts
```

### Step 1: Create Environment Files

#### `.env.development`
```env
# Frontend Development Environment
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_TITLE=Your App - Development
VITE_NODE_ENV=development
VITE_DEBUG_MODE=true

# Add your development service keys
# VITE_FIREBASE_API_KEY=dev_firebase_key
# VITE_GOOGLE_MAPS_KEY=dev_maps_key
```

#### `.env.production`
```env
# Frontend Production Environment  
VITE_API_BASE_URL=https://api.yourdomain.com/api
VITE_APP_TITLE=Your App
VITE_NODE_ENV=production
VITE_DEBUG_MODE=false

# Add your production service keys
# VITE_FIREBASE_API_KEY=prod_firebase_key
# VITE_GOOGLE_MAPS_KEY=prod_maps_key
```

### Step 2: Create Environment Configuration

Create `src/config/environment.js`:

```javascript
// Environment Configuration for Frontend
const config = {
    development: {
        apiUrl: 'http://localhost:8000/api',
        appTitle: 'Your App - Development',
        debugMode: true
    },
    production: {
        apiUrl: 'https://api.yourdomain.com/api', // UPDATE THIS
        appTitle: 'Your App',
        debugMode: false
    }
};

// Get environment from Vite or process.env
const environment = import.meta.env?.MODE || process.env.NODE_ENV || 'development';

// Select appropriate config
const selectedConfig = config[environment] || config.development;

export default {
    ...selectedConfig,
    environment,
    isDevelopment: environment === 'development',
    isProduction: environment === 'production'
};
```

### Step 3: Create API Service

Create `src/services/api.js`:

```javascript
import axios from 'axios';
import environmentConfig from '../config/environment';

// Create axios instance with environment-aware configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || environmentConfig.apiUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    if (environmentConfig.isDevelopment) {
      console.log(`🚀 [${environmentConfig.environment}] API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    if (environmentConfig.isDevelopment) {
      console.log(`✅ API Response: ${response.status}`);
    }
    return response;
  },
  (error) => {
    if (environmentConfig.isDevelopment) {
      console.error('API Error:', error.response?.data || error.message);
    }
    
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export default api;
```

### Step 4: Update Package.json Scripts

```json
{
  "scripts": {
    "dev": "vite --mode development",
    "prod": "vite --mode production",
    "build": "vite build",
    "build:dev": "vite build --mode development",
    "build:prod": "vite build --mode production",
    "preview": "vite preview"
  }
}
```

### Step 5: Create Build Scripts

#### `start-dev.sh`
```bash
#!/bin/bash
echo "🎨 Starting Frontend in DEVELOPMENT mode..."

if [ ! -f ".env.development" ]; then
    echo "Creating .env.development..."
    # Create default development environment file
fi

echo "📋 Configuration: Development"
echo "🌐 API URL: http://localhost:8000/api"

npm run dev
```

#### `build-prod.sh`
```bash
#!/bin/bash
echo "🏗️ Building Frontend for PRODUCTION..."

if [ ! -f ".env.production" ]; then
    echo "❌ .env.production file not found!"
    exit 1
fi

echo "📋 Configuration: Production"
npm run build:prod

echo "✅ Production build completed!"
echo "📁 Build output available in 'dist' folder"
```

---

## 📱 Mobile (React Native) Setup

### 📁 File Structure
```
your-react-native-project/
├── .env.development          # Development environment
├── .env.production          # Production environment
├── src/
│   ├── config/
│   │   └── environment.js   # Environment manager
│   └── services/
│       └── api.js          # API client
└── package.json            # Updated scripts
```

### Step 1: Install Dependencies
```bash
npm install react-native-config

# For iOS (React Native 0.60+)
cd ios && pod install && cd ..
```

### Step 2: Create Environment Files

#### `.env.development`
```env
API_BASE_URL=http://localhost:8000/api
APP_ENV=development
APP_NAME=YourApp Dev
DEBUG_MODE=true

# For device testing (replace with your computer's IP)
LOCAL_SERVER_URL=http://192.168.1.100:8000/api

ENABLE_DEBUGGING=true
ENABLE_FLIPPER=true
```

#### `.env.production`
```env
API_BASE_URL=https://api.yourdomain.com/api
APP_ENV=production
APP_NAME=YourApp
DEBUG_MODE=false

ENABLE_DEBUGGING=false
ENABLE_FLIPPER=false
```

### Step 3: Create Environment Configuration

Create `src/config/environment.js`:

```javascript
import Config from 'react-native-config';
import { Platform } from 'react-native';

class EnvironmentConfig {
  constructor() {
    this.env = Config.APP_ENV || 'development';
    this.isDevelopment = this.env === 'development';
    this.isProduction = this.env === 'production';
    
    this.api = {
      baseUrl: Config.API_BASE_URL || 'http://localhost:8000/api',
    };
    
    this.debug = {
      enabled: Config.DEBUG_MODE === 'true',
    };
    
    this.platform = {
      isIOS: Platform.OS === 'ios',
      isAndroid: Platform.OS === 'android',
    };
  }

  getApiUrl() {
    if (this.isDevelopment && this.platform.isAndroid) {
      // Android emulator uses 10.0.2.2 to access host machine
      return this.api.baseUrl.replace('localhost', '10.0.2.2');
    }
    
    if (this.isDevelopment && Config.LOCAL_SERVER_URL) {
      return Config.LOCAL_SERVER_URL;
    }
    
    return this.api.baseUrl;
  }

  log(message, data = null) {
    if (this.debug.enabled) {
      console.log(`[${this.env.toUpperCase()}] ${message}`, data || '');
    }
  }
}

const environmentConfig = new EnvironmentConfig();
export default environmentConfig;
```

### Step 4: Update Package.json Scripts

```json
{
  "scripts": {
    "start:dev": "ENVFILE=.env.development react-native start",
    "start:prod": "ENVFILE=.env.production react-native start",
    "android:dev": "ENVFILE=.env.development react-native run-android",
    "android:prod": "ENVFILE=.env.production react-native run-android --variant=release",
    "ios:dev": "ENVFILE=.env.development react-native run-ios",
    "ios:prod": "ENVFILE=.env.production react-native run-ios --configuration Release"
  }
}
```

### Step 5: Platform-Specific Configuration

#### Android: Update `android/app/build.gradle`
```gradle
apply from: project(':react-native-config').projectDir.getPath() + "/dotenv.gradle"
```

#### iOS: Update `ios/YourApp/Info.plist`
```xml
<key>CFBundleDisplayName</key>
<string>$(APP_NAME)</string>
```

---

## 🔄 Complete Full-Stack Setup

### Project Structure
```
your-project/
├── backend/
│   ├── .env.development
│   ├── .env.production
│   └── src/config/environment.js
├── frontend/
│   ├── .env.development  
│   ├── .env.production
│   └── src/config/environment.js
├── mobile/
│   ├── .env.development
│   ├── .env.production
│   └── src/config/environment.js
├── docker-compose.development.yml
├── docker-compose.production.yml
├── start-all-dev.sh
└── deploy-all-prod.sh
```

### Master Start Script: `start-all-dev.sh`
```bash
#!/bin/bash

echo "🚀 Starting Full Stack Application in DEVELOPMENT mode..."

# Start Backend
echo "🔧 Starting Backend..."
cd backend && ./start-dev.sh &
BACKEND_PID=$!

# Wait for backend to start
sleep 5

# Start Frontend
echo "🎨 Starting Frontend..."
cd ../frontend && ./start-dev.sh &
FRONTEND_PID=$!

# Optional: Start Mobile Metro
echo "📱 Starting Mobile Metro Bundler..."
cd ../mobile && npm run start:dev &
MOBILE_PID=$!

echo "✅ All services started!"
echo "🌐 Backend: http://localhost:8000"
echo "🎨 Frontend: http://localhost:3001"
echo "📱 Mobile: Metro bundler running"

# Wait for all processes
wait $BACKEND_PID $FRONTEND_PID $MOBILE_PID
```

### Docker Compose for Development
Create `docker-compose.development.yml`:

```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - NODE_ENV=development
    env_file:
      - ./backend/.env.development
    volumes:
      - ./backend:/app
      - /app/node_modules

  frontend:
    build: ./frontend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=development
    env_file:
      - ./frontend/.env.development
    volumes:
      - ./frontend:/app
      - /app/node_modules

  database:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

---

## 🎯 Usage Commands

### Backend Only
```bash
# Development
./start-dev.sh
npm run dev

# Production  
./start-prod.sh
npm run prod
```

### Frontend Only
```bash
# Development
./start-dev.sh
npm run dev

# Production
./build-prod.sh
npm run build:prod
```

### React Native Only
```bash
# Development
npm run start:dev
npm run android:dev
npm run ios:dev

# Production
npm run android:prod
npm run ios:prod
```

### Full Stack
```bash
# Development
./start-all-dev.sh

# Production
./deploy-all-prod.sh
```

---

## 🔍 Environment Testing

### Test Component (React/React Native)
```jsx
import React from 'react';
import environmentConfig from '../config/environment';

const EnvironmentTest = () => {
  return (
    <div style={{ padding: '20px', backgroundColor: environmentConfig.isDevelopment ? '#e6f3ff' : '#f0f8e6' }}>
      <h3>🔧 Environment Configuration</h3>
      <ul>
        <li><strong>Environment:</strong> {environmentConfig.environment}</li>
        <li><strong>API URL:</strong> {environmentConfig.getApiUrl?.() || environmentConfig.apiUrl}</li>
        <li><strong>Debug Mode:</strong> {environmentConfig.debugMode ? '✅' : '❌'}</li>
        <li><strong>Is Development:</strong> {environmentConfig.isDevelopment ? '✅' : '❌'}</li>
        <li><strong>Is Production:</strong> {environmentConfig.isProduction ? '✅' : '❌'}</li>
      </ul>
    </div>
  );
};

export default EnvironmentTest;
```

### Backend Test Endpoint
```javascript
// Add this to your backend routes
app.get('/api/environment', (req, res) => {
  res.json({
    environment: config.server.environment,
    apiUrl: config.api.baseUrl,
    isDevelopment: config.server.isDevelopment,
    isProduction: config.server.isProduction,
    timestamp: new Date().toISOString()
  });
});
```

---

## 🚨 Common Issues & Solutions

### Issue 1: Environment Variables Not Loading
**Solutions:**
- Restart your development server after creating/modifying `.env` files
- Check file names (`.env.development`, not `.env.dev`)
- Ensure files are in the correct directory (project root)
- For Vite: variables must start with `VITE_`
- For React Native: ensure `react-native-config` is properly installed

### Issue 2: API Connection Failures
**Solutions:**
- Verify backend is running on correct port
- Check API URLs in environment files
- For React Native: use device IP instead of localhost for physical device testing
- Check CORS settings in backend
- Verify network connectivity

### Issue 3: Build Failures
**Solutions:**
- Clear cache and reinstall dependencies
- Check for missing environment variables
- Verify all imports and file paths are correct
- For React Native: clean builds (`cd android && ./gradlew clean`)

### Issue 4: Wrong Environment Detection
**Solutions:**
- Check `NODE_ENV` is set correctly
- Verify script commands in `package.json`
- For production: ensure production environment variables are set
- Clear browser/Metro cache

---

## 📋 Implementation Checklist

### Basic Setup
- [ ] Created environment files (`.env.development`, `.env.production`)
- [ ] Created environment configuration manager
- [ ] Updated main application files to use environment config
- [ ] Added NPM scripts for different environments
- [ ] Created start/build scripts

### Testing
- [ ] Created environment test component/endpoint
- [ ] Tested development mode works
- [ ] Tested production mode works
- [ ] Verified API calls use correct URLs
- [ ] Tested environment switching

### Security
- [ ] Updated production URLs and keys
- [ ] Ensured sensitive data is not committed to version control
- [ ] Added `.env*` to `.gitignore`
- [ ] Verified production secrets are secure

### Team Setup
- [ ] Made scripts executable (`chmod +x *.sh`)
- [ ] Documented team workflow
- [ ] Created onboarding instructions
- [ ] Tested on different developer machines

---

## 🎯 Team Workflow

### Daily Development
1. **Clone repository**
2. **Run setup script**: `./start-dev.sh`
3. **Environment automatically detected**: Development
4. **API calls go to**: `localhost` or development server
5. **Debug features**: Enabled

### Staging/Testing
1. **Update staging environment** variables if needed
2. **Run staging build**: Use staging scripts/commands
3. **Test with staging server**
4. **Verify functionality** before production

### Production Deployment
1. **Update production environment** variables
2. **Run production build**: `./build-prod.sh` or equivalent
3. **Deploy built assets** to production server
4. **Environment automatically detected**: Production
5. **Debug features**: Disabled

---

## 🔐 Security Best Practices

### Environment Variables
- **Never commit** `.env` files with sensitive data to version control
- **Use different keys** for each environment (development, staging, production)
- **Keep production secrets** in secure CI/CD environment variables
- **Add `.env*`** to your `.gitignore` file

### Code Security  
- **Remove debug code** and console logs in production builds
- **Use HTTPS** in production environment variables
- **Validate environment** configuration before starting services
- **Implement proper authentication** and authorization

### Deployment Security
- **Use secure secrets management** for production deployments
- **Enable security headers** and CORS restrictions in production
- **Use environment-specific service accounts** and API keys
- **Monitor and log** security events in production

---

## 📞 Getting Help

### Debug Information to Collect
When reporting issues, include:
1. **Technology stack** (React, React Native, Node.js, etc.)
2. **Environment** (development, staging, production)
3. **Error messages** from console/logs
4. **Environment file contents** (remove sensitive data)
5. **Steps to reproduce** the issue

### Useful Debug Commands
```bash
# Check environment variables are loaded
echo $NODE_ENV

# Test API connectivity
curl http://localhost:8000/api/health

# Check if ports are in use
lsof -i :8000
lsof -i :3001

# Clear npm/yarn cache
npm cache clean --force
yarn cache clean

# Clear React Native cache
npx react-native start --reset-cache
```

---

## 🌟 Advanced Features

### Environment-Specific Features
- **Feature flags** controlled by environment
- **Different analytics** for each environment  
- **Environment-specific logging** levels
- **Conditional UI** components for development
- **Automated testing** configurations per environment

### CI/CD Integration
- **Automated deployments** based on environment
- **Environment-specific build** pipelines
- **Secrets management** in CI/CD systems
- **Automated testing** across environments

### Monitoring and Observability
- **Environment-aware logging**
- **Performance monitoring** per environment
- **Error tracking** and alerting
- **Health checks** and uptime monitoring

---

**🚀 Congratulations!** 

You now have a complete environment configuration system that will:
- ✅ **Streamline your development workflow**
- ✅ **Prevent deployment mistakes** 
- ✅ **Ensure team consistency**
- ✅ **Scale with your project growth**
- ✅ **Maintain security best practices**

**Happy coding across all environments! 🌍💻📱**
