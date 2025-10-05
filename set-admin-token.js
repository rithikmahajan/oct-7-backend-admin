// Simple script to set admin token in browser localStorage
// Run this in the browser console when testing the admin panel

const adminToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdXRoUHJvdmlkZXIiOiJlbWFpbCIsImxhc3RMb2dpbkF0IjpudWxsLCJwcmVmZXJyZWRDb3VudHJ5IjoiSU4iLCJwcmVmZXJyZWRDdXJyZW5jeSI6IklOUiIsImxvY2F0aW9uVXBkYXRlZEF0IjpudWxsLCJfaWQiOiI2OGNkNzFmM2YzMWViNWQ3MmE2YzhlMjUiLCJuYW1lIjoiQWRtaW4gVXNlciIsInBoTm8iOiI3MDA2MTE0Njk1IiwiaXNWZXJpZmllZCI6dHJ1ZSwiaXNQaG9uZVZlcmlmaWVkIjp0cnVlLCJpc0VtYWlsVmVyaWZpZWQiOnRydWUsImlzQWRtaW4iOnRydWUsImlzUHJvZmlsZSI6dHJ1ZSwiZW1haWwiOiJhZG1pbkB5b3JhYS5jb20iLCJwbGF0Zm9ybSI6bnVsbCwiX192IjowLCJ1cGRhdGVkQXQiOiIyMDI1LTEwLTAyVDIxOjA0OjAyLjYyMFoiLCJpYXQiOjE3NTk2MjQ2MzYsImV4cCI6MTc2MjIxNjYzNn0.aqgi5TUpUf0fKFcy-WzgfcKGm0O5n6q6tqQt2c5c5J8";

// Set in localStorage
localStorage.setItem('authToken', adminToken);
localStorage.setItem('adminToken', adminToken);

console.log('✅ Admin token set in localStorage');
console.log('Token expires:', new Date(1762216636 * 1000)); // Token expiration time

// Also set user data
const userData = {
  "_id": "68cd71f3f31eb5d72a6c8e25",
  "name": "Admin User",
  "phNo": "7006114695",
  "isVerified": true,
  "isPhoneVerified": true,
  "isEmailVerified": true,
  "isAdmin": true,
  "isProfile": true,
  "email": "admin@yoraa.com"
};

localStorage.setItem('userData', JSON.stringify(userData));

console.log('✅ Admin user data set in localStorage');
console.log('You can now use the admin panel with full authentication');
