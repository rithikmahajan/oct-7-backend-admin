# 🚀 Quick Fix Reference Card

## **THE PROBLEM**
TestFlight shows: "Unable to load latest categories. Showing cached categories."

## **THE SOLUTION** 
Change API URL from `localhost` to production server IP.

## **WHAT TO CHANGE**

**❌ BEFORE (localhost - only works in simulator):**
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

**✅ AFTER (environment-based - works everywhere):**
```javascript
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:8080/api'        // Development
  : 'http://185.193.19.244:8000/api';  // Production
```

## **WHERE TO CHANGE**
Look for files named:
- `api.js`
- `config.js` 
- `environment.js`
- `constants.js`

## **TEST URLs**
These should return JSON (not HTML):
- http://185.193.19.244:8000/api/health ✅ **WORKING**
- http://185.193.19.244:8000/api/categories ✅ **WORKING**

## **STEPS**
1. Update API config ✅
2. Test in simulator ✅  
3. Build for TestFlight ✅
4. Upload and test ✅

**Result:** Categories will load properly in TestFlight! 🎯
