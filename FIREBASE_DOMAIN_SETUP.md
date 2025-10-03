# Firebase Domain Authorization & reCAPTCHA Setup Guide

## Issue Analysis
- ✅ Firebase OTP sending successfully (verification ID generated)
- ❌ SMS not being delivered to actual phone number
- ⚠️ reCAPTCHA v2 verification triggered but permissions policy violation
- 🔍 Need to verify domain authorization and reCAPTCHA setup

## Step 1: Add Authorized Domains in Firebase Console

### 1.1 Access Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **yoraa-android-ios**
3. Navigate to **Authentication** → **Settings** → **Authorized domains**

### 1.2 Add Production Domain
Currently authorized domains likely include:
- `localhost` (for development)
- `yoraa-android-ios.firebaseapp.com` (default)

**ADD THESE DOMAINS:**
```
yoraa.in.net
www.yoraa.in.net
```

### 1.3 Verification Steps
1. Click **"Add domain"**
2. Enter: `yoraa.in.net`
3. Click **"Add"**
4. Repeat for `www.yoraa.in.net`
5. Save changes

## Step 2: Configure reCAPTCHA for Production Domain

### 2.1 Access reCAPTCHA Settings
1. In Firebase Console → **Authentication** → **Sign-in method**
2. Click on **Phone** provider
3. Scroll to **reCAPTCHA settings**

### 2.2 Update reCAPTCHA Configuration
The current error shows: `"Permissions policy violation: unload is not allowed"`

**Solution Options:**

#### Option A: Use Invisible reCAPTCHA (Current Setup)
- Verify reCAPTCHA is set to **"Invisible"** mode
- Ensure domain `yoraa.in.net` is added to reCAPTCHA site key

#### Option B: Use Test Phone Numbers (Development)
For immediate testing, add test phone numbers:
1. Go to **Authentication** → **Settings** → **Phone numbers for testing**
2. Add: `+917006114695` with test code `123456`

## Step 3: Verify Firebase Project Billing

### 3.1 Check Billing Status
SMS authentication requires Firebase Blaze plan:
1. Go to **Project Settings** → **Usage and billing**
2. Verify **Blaze (Pay as you go)** plan is active
3. Check SMS quota usage

### 3.2 Enable SMS Authentication
1. Navigate to **Authentication** → **Sign-in method**
2. Ensure **Phone** provider is **enabled**
3. Check **Enable phone number testing** if needed

## Step 4: Update Firebase Security Rules (If Applicable)

### 4.1 Check Firestore Rules
If using Firestore, ensure rules allow phone auth:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow phone authentication
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Step 5: Test Domain Configuration

### 5.1 Browser Developer Tools Check
1. Open `https://yoraa.in.net` in browser
2. Open Developer Tools (F12)
3. Go to **Console** tab
4. Try Firebase OTP again
5. Look for these specific errors:
   - `auth/unauthorized-domain`
   - `reCAPTCHA configuration error`
   - `billing-not-enabled`

### 5.2 Network Tab Analysis
1. Go to **Network** tab in Developer Tools
2. Try sending OTP
3. Look for failed requests to:
   - `firebase.googleapis.com`
   - `recaptcha.googleapis.com`
   - `identitytoolkit.googleapis.com`

## Step 6: Alternative Solutions

### 6.1 Add reCAPTCHA Container to HTML
Ensure the HTML has the reCAPTCHA container:
```html
<!-- Add to public/index.html if missing -->
<div id="recaptcha-container"></div>
```

### 6.2 Update Firebase Config for Production
Verify the Firebase config in your app matches the project:
```javascript
// Current config in your app
const firebaseConfig = {
  apiKey: "AIzaSyCIYkTNzIrk_RugNOybriphlQ8aVTJ-KD8",
  authDomain: "yoraa-android-ios.firebaseapp.com", // ← Verify this matches
  projectId: "yoraa-android-ios",
  // ... other config
};
```

## Immediate Action Items

1. **PRIORITY 1**: Add `yoraa.in.net` to Firebase authorized domains
2. **PRIORITY 2**: Verify Firebase Blaze billing plan is active
3. **PRIORITY 3**: Check reCAPTCHA settings for domain authorization
4. **PRIORITY 4**: Test with phone number `+917006114695`

## Expected Results After Fix
- ✅ No more "Permissions policy violation" errors
- ✅ SMS OTP delivered to actual phone number
- ✅ Successful authentication flow
- ✅ No infinite rendering issues

## Testing Checklist

After making changes:
- [ ] Clear browser cache and cookies
- [ ] Test on `https://yoraa.in.net` (not localhost)
- [ ] Verify SMS received on phone `+917006114695`
- [ ] Check browser console for errors
- [ ] Test complete authentication flow

## Troubleshooting Commands

If issues persist, check these in browser console:
```javascript
// Check Firebase config
console.log(firebase.apps[0].options);

// Check current domain
console.log(window.location.hostname);

// Check auth state
firebase.auth().onAuthStateChanged(user => console.log('Auth state:', user));
```
