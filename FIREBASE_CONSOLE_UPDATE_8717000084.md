# Firebase Console Update - New Admin Phone Number

## Overview
Admin phone number has been changed from `+917006114695` to `+918717000084` across all system files. Firebase Console configuration needs to be updated manually.

## Required Firebase Console Updates

### 1. Update Test Phone Number
- Go to Firebase Console → Authentication → Sign-in method → Phone
- Scroll to "Phone numbers for testing" section
- **Remove old test number**: `+917006114695` with code `123456`
- **Add new test number**: `+918717000084` with code `123456`
- Save changes

### 2. Verify Current Configuration
- Ensure Phone authentication is enabled
- Confirm reCAPTCHA v2 is configured
- Check that billing plan supports SMS (Blaze plan required)

## System Files Updated
✅ Backend: `src/controllers/authController/AuthController.js` - Admin phone validation
✅ Backend: `src/config/environment.js` - Default admin phone
✅ Frontend: `final/src/config/firebase.js` - Firebase config
✅ Frontend: `final/src/config/firebaseConfig.js` - App config
✅ Frontend: `final/src/screens/AuthFlow.jsx` - UI display

## Testing Process
1. Update Firebase Console test phone number
2. Deploy frontend with new configuration:
   ```bash
   cd final
   npm run build
   netlify deploy --prod --dir=build
   ```
3. Test authentication flow:
   - Navigate to admin login
   - Enter phone: `8717000084` 
   - Should receive test OTP: `123456`
   - Verify login success

## Expected Results
- Phone number `8717000084` should show in login interface
- Test OTP `123456` should work for authentication
- Admin role should be properly assigned
- SMS delivery may improve with new number format

## Troubleshooting
If OTP still doesn't work:
1. Check Firebase Console logs for SMS errors
2. Verify billing plan covers SMS for your region
3. Consider adding backup authentication method
4. Check phone number format in different components

**Next Step**: Update Firebase Console test phone number, then test the authentication flow.
