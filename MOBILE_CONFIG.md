# React Native App Configuration for API Connection

## The Problem
Your React Native app in TestFlight can't connect to `localhost` because:
- TestFlight runs on physical devices
- Physical devices can't access your computer's localhost
- The app needs a publicly accessible API server

## Solution Options

### Option 1: Use Production Server (Recommended)
Update your React Native app's API configuration:

```javascript
// config/api.js
const API_CONFIG = {
  // For development (simulator only)
  development: 'http://localhost:8081/api',
  
  // For production (TestFlight, App Store)
  production: 'http://185.193.19.244:8081/api'
};

// Use environment-based URL
const API_BASE_URL = __DEV__ 
  ? API_CONFIG.development
  : API_CONFIG.production;

export default API_BASE_URL;
```

### Option 2: Use Your Computer's Network IP (For Local Testing)
Find your computer's IP address on your local network:
```bash
# On macOS/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Use this IP in your React Native app
const API_BASE_URL = 'http://YOUR_COMPUTER_IP:8081/api';
```

## Current Server Status
- ✅ Backend API deployed to: `185.193.19.244:8081`
- ✅ CORS configured for mobile apps
- ✅ Production environment ready

## Update Your React Native App
1. Find your API configuration file (usually in `config/`, `constants/`, or `services/`)
2. Replace localhost URLs with the production server URL
3. Test in simulator first, then TestFlight

## Example React Native API Service
```javascript
// services/api.js
import axios from 'axios';

const API_BASE_URL = __DEV__ 
  ? 'http://localhost:8081/api'  // Development (simulator)
  : 'http://185.193.19.244:8081/api';  // Production (TestFlight/App Store)

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
```
