# Yoraa Admin Panel - Environment Configuration Guide

## Overview
This guide explains how to easily switch between local development and remote production environments for the Yoraa Admin Panel system.

## Project Structure
```
sep-30-admin-backend/
├── .env.development          # Backend development config
├── .env.production          # Backend production config
├── src/config/environment.js # Backend environment manager
├── start-development.sh     # Start backend in development mode
├── start-production.sh      # Start backend in production mode
└── final/
    ├── .env.development     # Frontend development config
    ├── .env.production      # Frontend production config
    ├── src/config/environment.js # Frontend environment manager
    ├── start-frontend-dev.sh    # Start frontend in dev mode
    └── build-frontend-prod.sh   # Build frontend for production
```

## Environment Configurations

### Development Environment
- **Backend API**: `http://localhost:8000/api`
- **Frontend**: `http://localhost:3001`
- **Database**: Local MongoDB (`mongodb://localhost:27017/yoraa`)
- **Admin Credentials**: Phone: `7006114695`, Password: `R@2727thik`

### Production Environment
- **Backend API**: `http://185.193.19.244:8000/api`
- **Frontend**: `http://185.193.19.244:3001`
- **Database**: Production MongoDB (configured in .env.production)
- **Admin Credentials**: Phone: `7006114695`, Password: `R@2727thik`

## Quick Start Commands

### Development Mode (Local)

1. **Start Backend (Development)**:
   ```bash
   ./start-development.sh
   # OR
   npm run dev
   ```

2. **Start Frontend (Development)**:
   ```bash
   cd final
   ./start-frontend-dev.sh
   # OR
   npm run dev
   ```

### Production Mode (Remote Server)

1. **Start Backend (Production)**:
   ```bash
   ./start-production.sh
   # OR
   npm run prod
   ```

2. **Build Frontend (Production)**:
   ```bash
   cd final
   ./build-frontend-prod.sh
   # OR
   npm run build:prod
   ```

## Manual Environment Switching

### Backend Environment Variables

**Development (.env.development)**:
```env
NODE_ENV=development
PORT=8000
HOST=0.0.0.0
MONGO_URI=mongodb://localhost:27017/yoraa
ADMIN_PHONE=7006114695
ADMIN_PASSWORD=R@2727thik
API_BASE_URL=http://localhost:8000/api
JWT_SECRET=development-secret-key
```

**Production (.env.production)**:
```env
NODE_ENV=production
PORT=8000
HOST=0.0.0.0
MONGO_URI=mongodb://localhost:27017/yoraa
ADMIN_PHONE=7006114695
ADMIN_PASSWORD=R@2727thik
API_BASE_URL=http://185.193.19.244:8000/api
JWT_SECRET=production-secret-key-change-this
```

### Frontend Environment Variables

**Development (.env.development)**:
```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_TITLE=Yoraa Admin Panel - Development
VITE_NODE_ENV=development
```

**Production (.env.production)**:
```env
VITE_API_BASE_URL=http://185.193.19.244:8000/api
VITE_APP_TITLE=Yoraa Admin Panel
VITE_NODE_ENV=production
```

## NPM Scripts

### Backend Scripts
```json
{
  "dev": "NODE_ENV=development nodemon index.js",
  "prod": "NODE_ENV=production node index.js",
  "start:dev": "NODE_ENV=development nodemon index.js",
  "start:prod": "NODE_ENV=production node index.js"
}
```

### Frontend Scripts
```json
{
  "dev": "vite --mode development",
  "prod": "vite --mode production",
  "build:dev": "vite build --mode development",
  "build:prod": "vite build --mode production"
}
```

## Admin Authentication Setup

The system includes an automatic admin setup service that:
1. Creates an admin user on server startup if it doesn't exist
2. Updates existing user to admin role if they exist but aren't admin
3. Uses credentials from environment configuration
4. Runs automatically when the database connects

### Admin Credentials
- **Phone**: `7006114695`
- **Password**: `R@2727thik`
- **Role**: Admin
- **Auto-created**: Yes (on server startup)

## Deployment Workflows

### Local Development Workflow
1. Start local MongoDB server
2. Run `./start-development.sh` to start backend
3. In another terminal: `cd final && ./start-frontend-dev.sh`
4. Access admin panel at `http://localhost:3001`
5. Login with admin credentials

### Production Deployment Workflow
1. Ensure production MongoDB is running
2. Update `.env.production` with actual production values
3. Run `./start-production.sh` to start backend
4. Build frontend: `cd final && ./build-frontend-prod.sh`
5. Deploy `final/dist` folder to web server
6. Access admin panel at production URL

## Environment Detection

The system automatically detects the environment using:
- **Backend**: `NODE_ENV` environment variable
- **Frontend**: Vite mode (`--mode development/production`)
- **Fallback**: Defaults to development if not specified

## Security Notes

### Development
- Uses development JWT secret
- CORS allows localhost origins
- Debug logging enabled

### Production
- **⚠️ IMPORTANT**: Change JWT secret in production
- Restricted CORS origins
- Error logging optimized
- Update database credentials for production

## Troubleshooting

### Common Issues

1. **"Environment file not found"**
   - Run the start scripts to auto-create environment files
   - Or manually create `.env.development` and `.env.production`

2. **"API connection failed"**
   - Check if backend is running on correct port
   - Verify environment configuration matches

3. **"Database connection error"**
   - Ensure MongoDB is running
   - Check MONGO_URI in environment file

4. **"Admin login failed"**
   - Admin user is auto-created on server startup
   - Check server logs for admin setup confirmation

### Logs and Debugging

The system provides detailed logging:
- Environment detection and validation
- Database connection status
- Admin user setup confirmation
- API request/response logging

## File Structure Details

### Backend Configuration Files
- `src/config/environment.js`: Central environment configuration manager
- `src/services/adminSetupService.js`: Automatic admin user setup
- `src/database/db.js`: Database connection with admin initialization

### Frontend Configuration Files
- `src/config/environment.js`: Frontend environment configuration
- `src/api/axiosConfig.js`: API client with environment-aware configuration

## Support

For issues or questions:
1. Check server logs for error messages
2. Verify environment file configurations
3. Ensure all scripts have executable permissions (`chmod +x script.sh`)
4. Test API connectivity using browser dev tools

---

**Last Updated**: Environment configuration implemented with automatic admin setup and easy switching between local/remote deployments.
