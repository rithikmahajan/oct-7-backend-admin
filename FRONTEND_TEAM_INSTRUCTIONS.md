# Frontend Team - Environment Setup Instructions

## Overview
This guide provides step-by-step instructions for the frontend team to implement the same environment configuration system used in the admin panel. This allows easy switching between local development and production environments.

---

## 🎯 What You'll Achieve

After following this guide, your frontend will:
- ✅ Automatically detect development vs production environment
- ✅ Use correct API URLs based on environment
- ✅ Have separate build configurations for dev/prod
- ✅ Easy deployment with simple commands
- ✅ Consistent environment management across the team

---

## 📁 File Structure You'll Create

```
your-frontend-project/
├── .env.development          # Development environment variables
├── .env.production          # Production environment variables
├── src/
│   ├── config/
│   │   └── environment.js   # Environment configuration manager
│   └── api/
│       └── axiosConfig.js   # API client configuration
├── start-dev.sh             # Development start script
├── build-prod.sh            # Production build script
└── package.json             # Updated with new scripts
```

---

## 📝 Step 1: Create Environment Configuration Files

### Create `src/config/environment.js`

```javascript
// Environment Configuration for Frontend
const config = {
    development: {
        apiUrl: 'http://localhost:8000/api',
        baseUrl: 'http://localhost:8000',
        appTitle: 'Your App - Development'
    },
    production: {
        apiUrl: 'http://185.193.19.244:8000/api',  // Replace with your production API
        baseUrl: 'http://185.193.19.244:8000',     // Replace with your production server
        appTitle: 'Your App'
    }
};

// Get environment from Vite or process.env
const environment = import.meta.env?.MODE || process.env.NODE_ENV || 'development';

// Select appropriate config
const selectedConfig = config[environment] || config.development;

// Export configuration object
export default {
    ...selectedConfig,
    environment,
    isDevelopment: environment === 'development',
    isProduction: environment === 'production'
};

// Also export individual values for convenience
export const { apiUrl, baseUrl, appTitle, isDevelopment, isProduction } = {
    ...selectedConfig,
    environment,
    isDevelopment: environment === 'development',
    isProduction: environment === 'production'
};
```

---

## 🔧 Step 2: Create Environment Variable Files

### Create `.env.development`

```env
# Development Environment Variables
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_TITLE=Your App - Development
VITE_NODE_ENV=development
VITE_DEBUG_MODE=true

# Add your specific development variables here
# VITE_FIREBASE_API_KEY=your_dev_firebase_key
# VITE_GOOGLE_MAPS_KEY=your_dev_maps_key
```

### Create `.env.production`

```env
# Production Environment Variables
VITE_API_BASE_URL=http://185.193.19.244:8000/api
VITE_APP_TITLE=Your App
VITE_NODE_ENV=production
VITE_DEBUG_MODE=false

# Add your specific production variables here
# VITE_FIREBASE_API_KEY=your_prod_firebase_key
# VITE_GOOGLE_MAPS_KEY=your_prod_maps_key
```

> **⚠️ Important Notes:**
> - Replace `185.193.19.244:8000` with your actual production server URL
> - All environment variables in Vite must start with `VITE_`
> - Never commit sensitive keys to version control
> - Update the app title and other variables as needed

---

## 🌐 Step 3: Update API Configuration

### Update `src/api/axiosConfig.js` (or your API client file)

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
  withCredentials: true, // Include if you need to send cookies
});

// Request interceptor with environment logging
api.interceptors.request.use(
  (config) => {
    // Log environment info (only in development)
    if (environmentConfig.isDevelopment) {
      console.log(`🚀 [${environmentConfig.environment}] API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    
    // Add authentication token if available
    const token = localStorage.getItem('authToken') || localStorage.getItem('token');
    if (token && token !== 'null' && token !== 'undefined') {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Handle FormData (for file uploads)
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    
    return config;
  },
  (error) => {
    console.error('🚨 API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor with environment-aware error handling
api.interceptors.response.use(
  (response) => {
    if (environmentConfig.isDevelopment) {
      console.log(`✅ [${environmentConfig.environment}] API Response: ${response.status} ${response.config?.method?.toUpperCase()} ${response.config?.url}`);
    }
    return response;
  },
  (error) => {
    // Log detailed errors in development
    if (environmentConfig.isDevelopment) {
      console.error(`❌ [${environmentConfig.environment}] API Error:`, {
        status: error.response?.status,
        method: error.config?.method?.toUpperCase(),
        url: error.config?.url,
        message: error.message,
        data: error.response?.data
      });
    }
    
    // Handle authentication errors
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
      // Redirect to login page
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export default api;

// Export environment config for use in components
export { environmentConfig };
```

---

## 📦 Step 4: Update Package.json Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "dev": "vite --mode development",
    "prod": "vite --mode production --host",
    "build": "vite build",
    "build:dev": "vite build --mode development",
    "build:prod": "vite build --mode production",
    "preview": "vite preview",
    "start:dev": "vite --mode development",
    "start:prod": "vite --mode production --host"
  }
}
```

---

## 🚀 Step 5: Create Deployment Scripts

### Create `start-dev.sh`

```bash
#!/bin/bash

# Frontend Development Start Script
echo "🎨 Starting Frontend in DEVELOPMENT mode..."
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
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_TITLE=Your App - Development
VITE_NODE_ENV=development
VITE_DEBUG_MODE=true
EOF
    echo -e "${GREEN}✅ .env.development created${NC}"
fi

echo -e "${BLUE}📋 Development Configuration:${NC}"
echo -e "  🌐 API URL: http://localhost:8000/api"
echo -e "  📱 Frontend URL: http://localhost:3001"
echo -e "  🔧 Environment: Development"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
fi

echo -e "${YELLOW}🚀 Starting development server...${NC}"
npm run dev
```

### Create `build-prod.sh`

```bash
#!/bin/bash

# Frontend Production Build Script
echo "🏗️  Building Frontend for PRODUCTION..."
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    echo -e "${YELLOW}⚠️  Creating .env.production file...${NC}"
    cat > .env.production << EOF
VITE_API_BASE_URL=http://185.193.19.244:8000/api
VITE_APP_TITLE=Your App
VITE_NODE_ENV=production
VITE_DEBUG_MODE=false
EOF
    echo -e "${GREEN}✅ .env.production created${NC}"
    echo -e "${RED}⚠️  Please update production URLs in .env.production${NC}"
fi

echo -e "${BLUE}📋 Production Configuration:${NC}"
echo -e "  🌐 API URL: $(grep VITE_API_BASE_URL .env.production | cut -d '=' -f2)"
echo -e "  🏭 Environment: Production"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
fi

echo -e "${YELLOW}🏗️  Building for production...${NC}"
npm run build:prod

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Production build completed successfully!${NC}"
    echo -e "${BLUE}📁 Build output available in 'dist' folder${NC}"
    echo ""
    echo -e "${BLUE}📝 Next Steps:${NC}"
    echo -e "  1. Test build: npm run preview"
    echo -e "  2. Deploy 'dist' folder to your server"
    echo -e "  3. Configure server for SPA routing"
else
    echo -e "${RED}❌ Build failed! Check errors above.${NC}"
    exit 1
fi
```

### Make Scripts Executable

```bash
chmod +x start-dev.sh
chmod +x build-prod.sh
```

---

## 🧩 Step 6: Using Environment Config in Components

### Example: Using in React Components

```jsx
// In any React component
import React from 'react';
import { environmentConfig } from '../api/axiosConfig';
// OR
import environmentConfig from '../config/environment';

const MyComponent = () => {
  return (
    <div>
      <h1>{environmentConfig.appTitle}</h1>
      <p>Environment: {environmentConfig.environment}</p>
      <p>API URL: {environmentConfig.apiUrl}</p>
      
      {environmentConfig.isDevelopment && (
        <div style={{ background: 'yellow', padding: '10px' }}>
          🚧 Development Mode - Debug info visible
        </div>
      )}
    </div>
  );
};

export default MyComponent;
```

### Example: Conditional Logging

```javascript
// Utility function for environment-aware logging
export const log = {
  info: (message, data) => {
    if (environmentConfig.isDevelopment) {
      console.log(`ℹ️ ${message}`, data);
    }
  },
  
  error: (message, error) => {
    if (environmentConfig.isDevelopment) {
      console.error(`❌ ${message}`, error);
    } else {
      // In production, you might want to send to error reporting service
      console.error(message);
    }
  },
  
  warn: (message, data) => {
    if (environmentConfig.isDevelopment) {
      console.warn(`⚠️ ${message}`, data);
    }
  }
};
```

---

## 🎮 Step 7: Usage Commands

### For Local Development
```bash
# Start development server
./start-dev.sh
# OR
npm run dev

# Build for development (with dev config)
npm run build:dev
```

### For Production
```bash
# Build for production
./build-prod.sh
# OR
npm run build:prod

# Preview production build locally
npm run preview
```

---

## 🔍 Step 8: Verification and Testing

### Test Environment Detection

Create a test component to verify everything works:

```jsx
// src/components/EnvironmentTest.jsx
import React from 'react';
import environmentConfig from '../config/environment';

const EnvironmentTest = () => {
  return (
    <div style={{ 
      padding: '20px', 
      border: '2px solid #ccc', 
      margin: '10px',
      backgroundColor: environmentConfig.isDevelopment ? '#e6f3ff' : '#f0f8e6'
    }}>
      <h3>🔧 Environment Configuration Test</h3>
      <ul>
        <li><strong>Environment:</strong> {environmentConfig.environment}</li>
        <li><strong>API URL:</strong> {environmentConfig.apiUrl}</li>
        <li><strong>Base URL:</strong> {environmentConfig.baseUrl}</li>
        <li><strong>App Title:</strong> {environmentConfig.appTitle}</li>
        <li><strong>Is Development:</strong> {environmentConfig.isDevelopment ? '✅' : '❌'}</li>
        <li><strong>Is Production:</strong> {environmentConfig.isProduction ? '✅' : '❌'}</li>
      </ul>
      
      <h4>Environment Variables (Vite):</h4>
      <ul>
        <li><strong>VITE_API_BASE_URL:</strong> {import.meta.env.VITE_API_BASE_URL}</li>
        <li><strong>MODE:</strong> {import.meta.env.MODE}</li>
        <li><strong>DEV:</strong> {import.meta.env.DEV ? '✅' : '❌'}</li>
        <li><strong>PROD:</strong> {import.meta.env.PROD ? '✅' : '❌'}</li>
      </ul>
    </div>
  );
};

export default EnvironmentTest;
```

Add this component temporarily to your app to verify the configuration works correctly.

---

## 🚨 Common Issues and Solutions

### Issue 1: Environment Variables Not Loading
**Problem:** `import.meta.env.VITE_*` returns undefined

**Solutions:**
- Ensure all custom env variables start with `VITE_`
- Restart your development server after creating/modifying .env files
- Check that .env files are in the root directory (same level as package.json)

### Issue 2: Wrong API URL in Production
**Problem:** App still uses localhost in production build

**Solutions:**
- Verify `.env.production` has correct `VITE_API_BASE_URL`
- Use `npm run build:prod` instead of `npm run build`
- Clear browser cache after deploying new build

### Issue 3: CORS Errors
**Problem:** Frontend can't connect to API

**Solutions:**
- Ensure backend allows your frontend domain in CORS settings
- Check that API server is running and accessible
- Verify network connectivity to production server

### Issue 4: Build Fails
**Problem:** `npm run build:prod` fails

**Solutions:**
- Run `npm install` to ensure all dependencies are installed
- Check for TypeScript errors if using TypeScript
- Verify all imported files exist and paths are correct

---

## 📋 Checklist for Implementation

Use this checklist to ensure you've implemented everything correctly:

- [ ] Created `src/config/environment.js`
- [ ] Created `.env.development` and `.env.production` files
- [ ] Updated your API client (axios/fetch) configuration
- [ ] Added new scripts to `package.json`
- [ ] Created `start-dev.sh` and `build-prod.sh` scripts
- [ ] Made scripts executable (`chmod +x`)
- [ ] Updated production URLs in `.env.production`
- [ ] Tested development mode works (`npm run dev`)
- [ ] Tested production build works (`npm run build:prod`)
- [ ] Verified API calls use correct URLs in both environments
- [ ] Added environment test component (optional but recommended)

---

## 🎯 Team Workflow

### For Daily Development
1. Use `./start-dev.sh` or `npm run dev` for local development
2. Environment automatically detects as development
3. API calls go to `localhost:8000/api`
4. Debug logging is enabled

### For Production Deployment
1. Update `.env.production` with actual production URLs
2. Run `./build-prod.sh` or `npm run build:prod`
3. Deploy the `dist` folder to your web server
4. Environment automatically detects as production
5. API calls go to production server

### For Team Consistency
- All team members use the same environment files
- Scripts ensure everyone has the same setup
- Environment detection prevents deployment mistakes
- Clear separation between dev and prod configurations

---

## 🔐 Security Best Practices

1. **Never commit sensitive keys** to version control
2. **Use different API keys** for development and production
3. **Keep `.env.local`** in `.gitignore` for personal overrides
4. **Validate environment** before building for production
5. **Use HTTPS** in production environment variables

---

## 📞 Support and Questions

If you encounter issues:
1. Check the browser console for error messages
2. Verify environment files exist and have correct values
3. Ensure backend server is running and accessible
4. Check network tab in dev tools for API call failures
5. Test with the environment test component

**Need Help?** Contact the backend team with:
- Error messages from browser console
- Network tab screenshots showing failed requests
- Current environment configuration files
- Steps you've already tried

---

**Happy coding! 🚀**

*This configuration system will make your development workflow smoother and deployments more reliable.*
