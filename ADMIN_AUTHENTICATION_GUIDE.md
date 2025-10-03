# Admin Panel Authentication - Deployment Guide

## Overview
This system provides a permanent solution for admin authentication with automatic admin user creation.

## Features
✅ Automatic admin user creation on server startup
✅ Phone number and password only authentication  
✅ No email or forgot password options
✅ Admin privilege validation
✅ Robust error handling
✅ Network error recovery

## Admin Credentials
- **Phone**: 7006114695
- **Password**: R@2727thik

## How It Works

### 1. Server Startup
- When the server starts, it connects to the database
- The `adminSetupService` automatically runs and checks for admin users
- If no admin exists with the correct phone number, it creates one
- If an admin exists but with different credentials, it updates them

### 2. Authentication Flow
- Frontend shows only phone and password fields
- User enters credentials
- Backend validates against database
- Checks `isAdmin: true` flag
- Redirects to admin dashboard on success

### 3. Security Features
- Password hashing with bcrypt
- JWT token authentication
- Admin role validation
- Input sanitization

## Deployment Steps

### For Remote Server (Contabo VPS: 185.193.19.244)

1. **Upload/Sync Code to Server**
   ```bash
   # Upload your updated backend code to the server
   scp -r /path/to/backend root@185.193.19.244:/path/to/server/directory
   ```

2. **Install Dependencies** (if needed)
   ```bash
   ssh root@185.193.19.244
   cd /path/to/backend
   npm install
   ```

3. **Start/Restart Server**
   ```bash
   # The admin user will be created automatically on startup
   npm start
   # or if using PM2
   pm2 restart app
   ```

4. **Verify Admin Creation**
   ```bash
   # Check server logs for admin creation messages
   # You should see: "✅ Admin user created successfully" or "✅ Admin user already exists"
   ```

### For Local Development

1. **Start Backend**
   ```bash
   cd /Users/rithikmahajan/Desktop/sep-30-admin-backend
   npm start
   ```

2. **Start Frontend**
   ```bash
   cd /Users/rithikmahajan/Desktop/sep-30-admin-backend/final
   npm run dev
   ```

3. **Test Authentication**
   - Open http://localhost:3001
   - Enter phone: 7006114695
   - Enter password: R@2727thik
   - Click "Sign in to Admin Dashboard"

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/logout` - Logout

### Admin Management
- `GET /api/auth/admin/status` - Check/create admin user
- `POST /api/auth/admin/reset-password` - Reset admin password (admin only)

## Configuration Files

### Frontend API Configuration
- **File**: `final/src/api/axiosConfig.js`
- **Current**: Points to `http://185.193.19.244:8000/api`
- **Local**: Change to `http://localhost:8000/api` for local development

### Backend Database
- **File**: `src/database/db.js`
- **Feature**: Auto-initializes admin user on connection

### Admin Service
- **File**: `src/services/adminSetupService.js`
- **Purpose**: Handles all admin user management

## Troubleshooting

### Admin User Not Created
1. Check server logs for database connection errors
2. Verify MongoDB connection string
3. Call `GET /api/auth/admin/status` to manually trigger creation

### Authentication Fails
1. Verify server is accessible at correct IP/port
2. Check network connectivity
3. Verify admin user exists in database
4. Check browser console for detailed errors

### Network Issues
1. Ensure server is running on correct port (8000)
2. Check firewall settings on VPS
3. Verify IP address is correct (185.193.19.244)

## Security Notes
- Admin credentials are hardcoded for this specific use case
- Password is hashed with bcrypt before storage
- JWT tokens expire and require renewal
- Only admin users can access admin routes

## Files Modified
- `src/services/adminSetupService.js` - New admin service
- `src/database/db.js` - Auto-initialize admin
- `src/routes/AuthRoutes.js` - Admin management routes
- `final/src/screens/AuthFlow.jsx` - Clean UI, phone-only auth
- `final/src/api/axiosConfig.js` - Remote server configuration

## Next Steps After Deployment
1. Upload code to remote server
2. Restart server (admin user auto-created)
3. Test login at frontend URL
4. Remove any temporary setup scripts
5. Monitor logs for successful authentication
