# Yoraa Backend Deployment Guide

This guide explains how to deploy only the backend API server (excluding the admin panel frontend) to your production server.

## 🚀 Deployment Methods

### Method 1: Direct Server Deployment (Recommended)

This method uses rsync to transfer files and PM2 for process management.

#### Prerequisites
- Node.js 18+ installed on server
- PM2 installed globally: `npm install -g pm2`
- SSH access to your server
- Git installed on server (optional)

#### Step 1: Configure Deployment Script
Edit `deploy-backend.sh` and update these variables:
```bash
SERVER_USER="your-username"          # Your server username
SERVER_HOST="your-server-ip"         # Your server IP/domain
SERVER_PATH="/var/www/yoraa-backend" # Deployment path on server
SSH_KEY_PATH="~/.ssh/id_rsa"        # Path to your SSH private key
```

#### Step 2: Deploy
```bash
# Make sure you're in the project root directory
cd /Users/rithikmahajan/Desktop/sep-30-admin-backend

# Run the deployment script
./deploy-backend.sh
```

#### Step 3: Configure Environment
On your server, create the `.env` file with your production variables:
```bash
ssh your-username@your-server-ip
cd /var/www/yoraa-backend
nano .env
```

Add your environment variables:
```env
NODE_ENV=production
PORT=8080
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
# Add all other required environment variables
```

### Method 2: Docker Deployment

Use this method if you prefer containerized deployment.

#### Prerequisites
- Docker and Docker Compose installed on server

#### Step 1: Build and Deploy
```bash
# Build the Docker image
docker build -t yoraa-backend .

# Or use Docker Compose (recommended)
docker-compose up -d
```

#### Step 2: Environment Configuration
Create `.env` file in the deployment directory with your production variables (same as Method 1).

## 📁 What Gets Deployed

### Included Files:
- ✅ `index.js` - Main server file
- ✅ `package.json` - Dependencies
- ✅ `ecosystem.config.js` - PM2 configuration
- ✅ `src/` - All backend source code
- ✅ Firebase configuration files
- ✅ Service account keys
- ✅ Other backend configuration files

### Excluded Files:
- ❌ `final/` - Admin panel frontend (React app)
- ❌ `node_modules/` - Will be installed fresh on server
- ❌ `.env` files - Must be configured on server
- ❌ Development files (logs, cache, etc.)
- ❌ Git history and IDE files

## 🔧 Server Setup Commands

### Initial Server Setup
```bash
# Install Node.js (if not installed)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
npm install -g pm2

# Create application directory
sudo mkdir -p /var/www/yoraa-backend
sudo chown $USER:$USER /var/www/yoraa-backend

# Create logs directory
sudo mkdir -p /var/log/pm2
sudo chown $USER:$USER /var/log/pm2
```

### Nginx Configuration (Optional)
If using Nginx as a reverse proxy:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🔍 Post-Deployment Verification

### Check Application Status
```bash
# SSH to your server
ssh your-username@your-server-ip

# Check PM2 status
pm2 status

# View logs
pm2 logs yoraa-api

# Monitor application
pm2 monit

# Check if API is responding
curl http://localhost:8080/health
```

### Health Check Endpoints
Your API provides these health check endpoints:
- `GET /health` - Basic health status
- `GET /api/health` - Detailed API health info

## 🔄 Regular Deployment Updates

After making changes to your backend code:

```bash
# Simply run the deployment script again
./deploy-backend.sh
```

The script will:
1. Sync only changed files
2. Install any new dependencies
3. Restart the application
4. Verify it's running

## 🛠️ Troubleshooting

### Common Issues:

1. **Permission Denied**
   ```bash
   # Fix file permissions
   chmod +x deploy-backend.sh
   ```

2. **SSH Connection Issues**
   ```bash
   # Test SSH connection
   ssh -i ~/.ssh/id_rsa your-username@your-server-ip
   ```

3. **PM2 Not Starting**
   ```bash
   # Check PM2 status and logs
   pm2 status
   pm2 logs yoraa-api
   ```

4. **Port Already in Use**
   ```bash
   # Find process using port 8080
   sudo lsof -i :8080
   # Kill if necessary
   sudo kill -9 <PID>
   ```

5. **Environment Variables Missing**
   - Ensure `.env` file exists on server
   - Check all required variables are set
   - Restart application after updating env vars

## 📝 Maintenance Commands

```bash
# Restart application
pm2 restart yoraa-api

# Stop application
pm2 stop yoraa-api

# View real-time logs
pm2 logs yoraa-api --lines 100

# Check resource usage
pm2 monit

# Save PM2 configuration
pm2 save

# Setup PM2 to start on system boot
pm2 startup
```

## 🔐 Security Considerations

1. **Environment Variables**: Never commit `.env` files to Git
2. **SSH Keys**: Use key-based authentication, not passwords
3. **Firewall**: Only expose necessary ports (80, 443, 22)
4. **Updates**: Keep Node.js and dependencies updated
5. **Monitoring**: Set up log monitoring and alerting

---

**Note**: This deployment excludes the admin panel (`final/` directory). The admin panel should be deployed separately as a static frontend application.
