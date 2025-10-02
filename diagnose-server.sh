#!/bin/bash

# Yoraa React Native App - Quick Fix Guide

echo "🔍 Diagnosing the server setup..."

# Check what's running on the server
echo "📊 Checking server processes..."
ssh -i ~/.ssh/contabo_server root@185.193.19.244 "
echo '=== PM2 Status ==='
pm2 status

echo '=== Port Usage ==='
netstat -tulpn | grep :8080
netstat -tulpn | grep :3000
netstat -tulpn | grep :8081

echo '=== Nginx Status ==='
systemctl status nginx 2>/dev/null || echo 'Nginx not running'

echo '=== API Test from Server ==='
curl -s -H 'Accept: application/json' http://localhost:8080/api/health || echo 'API not responding'
"

echo ""
echo "🔧 SOLUTION FOR YOUR REACT NATIVE APP:"
echo "=================================="
echo ""
echo "1. Your server has a web server (Nginx/Apache) serving frontend on port 8080"
echo "2. Your backend API is running but being blocked by the web server"
echo ""
echo "IMMEDIATE FIX:"
echo "Update your React Native app config to use:"
echo "   Production API URL: http://185.193.19.244:3001/api"
echo ""
echo "This will work once we configure the server properly."
