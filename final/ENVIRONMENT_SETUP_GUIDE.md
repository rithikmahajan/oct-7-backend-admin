# 🔧 Environment Configuration Guide

## 🎯 Quick API Switching

### Method 1: Using Environment Files
```bash
# Development with localhost backend
npm run dev

# Development with local backend (different port)
npm run dev:local

# Staging environment
npm run dev:staging

# Production environment (for testing)
npm run prod
```

### Method 2: Quick API Override (Temporary)
```bash
# Switch to local API instantly
npm run api:local

# Switch to production API for testing
npm run api:production  

# Switch to old server for comparison
npm run api:old
```

### Method 3: Environment Variable Override
```bash
# Override API URL directly
VITE_API_BASE_URL=https://your-custom-api.com/api npm run dev

# Use specific API endpoint
VITE_API_OVERRIDE=LOCAL npm run dev
```

---

## 📁 Environment Files

### `.env.development` (Default Development)
- **API**: `http://localhost:8000/api`
- **Use Case**: Standard local development
- **Firebase**: Development credentials

### `.env.local` (Local Backend Variants)
- **API**: `http://localhost:8080/api` or custom IP
- **Use Case**: Different local backend port/IP
- **Firebase**: Development credentials

### `.env.staging` (Staging Environment)
- **API**: `https://staging-api.yoraa.com/api`
- **Use Case**: Testing before production
- **Firebase**: Production credentials (shared)

### `.env.production` (Production)
- **API**: `https://yoraa.in.net/api`
- **Use Case**: Live production deployment
- **Firebase**: Production credentials

---

## 🚀 Build Commands

### Development Builds
```bash
# Build for local development
npm run build:dev

# Build for local backend testing
npm run build:local

# Build for staging deployment
npm run build:staging
```

### Production Builds
```bash
# Build for production deployment
npm run build:prod
```

---

## 🔄 API Endpoints Reference

```javascript
// Available in src/config/environment.js
export const API_ENDPOINTS = {
  LOCAL: 'http://localhost:8000/api',
  PRODUCTION: 'https://yoraa.in.net/api',
  OLD_SERVER: 'http://185.193.19.244:8000/api',
  STAGING: 'https://staging-api.yoraa.com/api'
};
```

---

## 🛠️ Environment Variables Reference

### API Configuration
- `VITE_API_BASE_URL` - Main API endpoint
- `VITE_API_OVERRIDE` - Quick override (LOCAL, PRODUCTION, OLD_SERVER, STAGING)
- `VITE_ADMIN_TOKEN` - Admin authentication token

### Firebase Configuration
- `VITE_FIREBASE_API_KEY` - Firebase API key
- `VITE_FIREBASE_AUTH_DOMAIN` - Firebase auth domain
- `VITE_FIREBASE_PROJECT_ID` - Firebase project ID
- `VITE_FIREBASE_STORAGE_BUCKET` - Firebase storage bucket
- `VITE_FIREBASE_MESSAGING_SENDER_ID` - FCM sender ID
- `VITE_FIREBASE_APP_ID` - Firebase app ID

### App Configuration
- `VITE_NODE_ENV` - Environment mode (development, staging, production)
- `VITE_APP_NAME` - Application display name
- `VITE_DEBUG` - Enable/disable debug mode

---

## 🔍 Debugging Environment

### Check Current Environment
```bash
npm run env:check
```

### Console Logging
The app automatically logs:
- Current environment mode
- Final API URL being used
- Any overrides applied

Look for these in browser console:
```
🔧 Environment detected: production
🔧 Final API URL: https://yoraa.in.net/api
```

---

## 📝 Common Use Cases

### 1. **Local Development**
```bash
npm run dev
# Uses localhost:8000/api
```

### 2. **Test Against Production API**
```bash
npm run api:production
# Uses https://yoraa.in.net/api locally
```

### 3. **Quick Backend Switch**
```bash
npm run api:old
# Uses http://185.193.19.244:8000/api
```

### 4. **Custom API Testing**
```bash
VITE_API_BASE_URL=https://test-api.example.com/api npm run dev
```

### 5. **Staging Deployment**
```bash
npm run build:staging
# Builds with staging configuration
```

---

## 🔧 Troubleshooting

### Issue: Wrong API URL
**Solution**: Check environment variables and restart dev server
```bash
# Check current config
npm run env:check

# Restart with specific config
npm run dev:staging
```

### Issue: Firebase Not Working
**Solution**: Verify Firebase environment variables
```bash
echo $VITE_FIREBASE_API_KEY
echo $VITE_FIREBASE_PROJECT_ID
```

### Issue: Build Using Wrong Environment
**Solution**: Use specific build command
```bash
# Instead of generic build
npm run build:prod
```

---

## 🎯 Best Practices

1. **Use specific scripts** instead of generic `npm run dev`
2. **Check console logs** to verify correct API URL
3. **Use environment files** instead of hardcoding URLs
4. **Test with different environments** before deployment
5. **Keep staging and production Firebase configs separate** when possible

---

## 🚀 Quick Reference

| Command | Environment | API URL |
|---------|------------|---------|
| `npm run dev` | Development | localhost:8000 |
| `npm run dev:local` | Development | localhost:8080 |
| `npm run dev:staging` | Staging | staging-api.yoraa.com |
| `npm run api:production` | Override | yoraa.in.net |
| `npm run api:old` | Override | 185.193.19.244:8000 |

**Current Issue Fix**: Use `npm run api:production` to test with correct API URL!
