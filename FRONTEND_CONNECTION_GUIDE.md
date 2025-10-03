# Frontend Team Local Network Connection Guide

## 🌐 Network Configuration Overview

**Backend Server IP**: `192.168.1.53`
**Production Backend**: `https://yoraa.in.net/api`
**Frontend Local**: `http://localhost:3000`
**Admin Phone**: `8717000084`

## 📋 Prerequisites

### 1. Required Software
```bash
# Install Node.js 18+ and npm
node --version  # Should be 18+
npm --version   # Should be 8+

# Install Git
git --version
```

### 2. Network Access
- Connect to the same WiFi network as backend server (`192.168.1.53`)
- Ensure port `3000` is available for frontend development
- Verify network connectivity to backend

## 🚀 Setup Instructions

### Step 1: Clone and Setup
```bash
# Clone the frontend repository
git clone [your-frontend-repo-url]
cd final

# Install dependencies
npm install

# Verify installation
npm list --depth=0
```

### Step 2: Environment Configuration

Create `.env.local` file in the `final` directory:
```bash
# .env.local
VITE_NODE_ENV=development
VITE_API_BASE_URL=http://192.168.1.53:8000/api
VITE_BACKEND_URL=http://192.168.1.53:8000
```

### Step 3: Update API Configuration (if needed)

Update `final/src/config/api.js` (if exists):
```javascript
const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://192.168.1.53:8000/api';

export const apiConfig = {
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
};
```

## 🏃‍♂️ Running the Frontend

### Development Server
```bash
cd final
npm run dev
```

**Expected Output:**
```
  Local:   http://localhost:3000/
  Network: http://192.168.1.53:3000/
  
  ready in 1234ms.
```

### Production Build (for testing)
```bash
# Build for production
npm run build

# Preview production build locally
npm run preview
```

## 🔧 Network Testing

### 1. Test Backend Connectivity
```bash
# Test from your machine
curl http://192.168.1.53:8000/api/health

# Expected response:
# {"success":true,"status":"healthy","message":"API is operational"}
```

### 2. Test Frontend to Backend Communication

Open browser console and test:
```javascript
// Test API call from frontend
fetch('http://192.168.1.53:8000/api/health')
  .then(response => response.json())
  .then(data => console.log('Backend Response:', data))
  .catch(error => console.error('Connection Error:', error));
```

## 🔐 Firebase Authentication Setup

### Current Configuration
- **Project ID**: `yoraa-android-ios`
- **Auth Domain**: `yoraa-android-ios.firebaseapp.com`
- **Admin Phone**: `+918717000084`
- **Test OTP Code**: `123456`

### Firebase Console Access Required
1. Request access to Firebase Console from admin
2. Verify test phone number configuration:
   - Go to Authentication → Sign-in method → Phone
   - Ensure `+918717000084` is configured with test code `123456`

## 📱 Testing Authentication Flow

### 1. Admin Login Test
```bash
# Visit frontend
open http://localhost:3000

# Navigate to admin login
# Enter phone: 8717000084
# Enter OTP: 123456 (test code)
```

### 2. API Integration Test
```javascript
// Test send OTP
const sendOTP = async () => {
  try {
    const response = await fetch('http://192.168.1.53:8000/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber: '+918717000084' })
    });
    const data = await response.json();
    console.log('OTP Response:', data);
  } catch (error) {
    console.error('OTP Error:', error);
  }
};

sendOTP();
```

## 🛠️ Development Workflow

### Hot Reload Development
```bash
# Start development server with network access
npm run dev -- --host 0.0.0.0

# This allows other devices on network to access:
# http://192.168.1.53:3000
```

### Network Debugging
```bash
# Check network connectivity
ping 192.168.1.53

# Test port accessibility
telnet 192.168.1.53 8000

# Monitor network requests
# Use browser DevTools → Network tab
```

## 🔍 Troubleshooting

### Common Issues

#### 1. CORS Errors
**Problem**: Cross-origin requests blocked
**Solution**: Backend should have CORS configured for your IP

#### 2. Network Timeout
**Problem**: Connection timeout to `192.168.1.53`
**Solutions**:
- Verify same WiFi network
- Check firewall settings
- Test with `ping 192.168.1.53`

#### 3. Firebase Auth Errors
**Problem**: Firebase authentication failing
**Solutions**:
- Verify Firebase Console test phone setup
- Check browser console for Firebase errors
- Ensure proper Firebase config

#### 4. API 404 Errors
**Problem**: API endpoints not found
**Solutions**:
- Verify backend is running: `curl http://192.168.1.53:8000/api/health`
- Check API endpoint paths
- Verify environment variables

### Network Configuration Check
```bash
# Verify your network setup
ipconfig getifaddr en0  # macOS
ip route get 1 | awk '{print $7}' # Linux
ipconfig | findstr IPv4 # Windows

# Should be in 192.168.1.x range
```

## 📋 Development Checklist

### Before Starting Development
- [ ] Connected to same WiFi network
- [ ] Node.js 18+ installed
- [ ] Repository cloned
- [ ] Dependencies installed (`npm install`)
- [ ] Environment file created (`.env.local`)
- [ ] Backend connectivity tested
- [ ] Firebase Console access confirmed

### During Development
- [ ] Frontend running on `http://localhost:3000`
- [ ] Backend accessible at `http://192.168.1.53:8000`
- [ ] Hot reload working
- [ ] API calls successful
- [ ] Firebase auth functional
- [ ] Browser console checked for errors

### Testing Authentication
- [ ] Admin login form loads
- [ ] Phone number `8717000084` displays correctly
- [ ] OTP request works
- [ ] Test code `123456` authenticates
- [ ] Admin dashboard accessible
- [ ] JWT token stored properly

## 🚨 Important Notes

1. **Network Stability**: Ensure stable WiFi connection throughout development
2. **IP Changes**: If `192.168.1.53` changes, update all configuration files
3. **Firewall**: Backend server firewall should allow connections from your IP
4. **Firebase Limits**: Test phone numbers have usage limits in Firebase
5. **Production vs Development**: Always test with local backend first

## 📞 Support Contacts

**Backend Team**: For API issues, server connectivity
**Firebase Admin**: For authentication configuration
**Network Admin**: For WiFi/network access issues

---

**Quick Start Command**:
```bash
cd final && npm install && npm run dev
```

**Test URL**: http://localhost:3000
**Backend Health**: http://192.168.1.53:8000/api/health

## 🔧 Advanced Configuration

### For Team Collaboration

If multiple frontend developers need access:

```bash
# Start with network binding (allows team access)
npm run dev -- --host 0.0.0.0 --port 3000

# Other team members can access:
# http://192.168.1.53:3000
```

### Proxy Configuration (Alternative)

If direct API calls fail, update `vite.config.js`:
```javascript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://192.168.1.53:8000',
        changeOrigin: true,
        secure: false
      }
    }
  }
});
```

### Mobile Development Setup

For React Native testing:
```javascript
// config/api.js
const getApiUrl = () => {
  if (__DEV__) {
    return 'http://192.168.1.53:8000/api';  // Local network
  }
  return 'https://yoraa.in.net/api';         // Production
};
```

## 🔄 Environment Switching

### Development Environment
```bash
# .env.development
VITE_API_URL=http://192.168.1.53:8000/api
VITE_WEBSOCKET_URL=ws://192.168.1.53:8000
VITE_ENV=development
```

### Production Environment
```bash
# .env.production
VITE_API_URL=https://yoraa.in.net/api
VITE_WEBSOCKET_URL=wss://yoraa.in.net
VITE_ENV=production
```

### Auto Environment Detection
```javascript
// utils/environment.js
export const isProduction = import.meta.env.PROD;
export const isDevelopment = import.meta.env.DEV;
export const apiUrl = import.meta.env.VITE_API_URL;

console.log('Environment:', { isProduction, isDevelopment, apiUrl });
```
