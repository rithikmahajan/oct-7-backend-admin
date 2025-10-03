# 🌐 Finding Your Computer's IP Address for React Native

## Quick Commands to Find Your IP:

### Method 1: Basic IP Discovery
```bash
# Run this command to see all network interfaces:
ifconfig | grep "inet " | grep -v 127.0.0.1

# Alternative command:
ifconfig en0 | grep 'inet ' | awk '{print $2}'
```

### Method 2: Specific Interface Check
```bash
# For WiFi (most common):
ipconfig getifaddr en0

# For Ethernet:
ipconfig getifaddr en1

# For other interfaces:
ipconfig getifaddr en2
```

### Method 3: System Preferences (GUI Method)
1. Click Apple menu → System Preferences
2. Click Network
3. Select your active connection (WiFi or Ethernet)
4. Your IP address will be displayed

## 🔍 Expected Output Examples:

When you run the commands, look for output like:
```
inet 192.168.1.100 netmask 0xffffff00 broadcast 192.168.1.255
inet 10.0.0.45 netmask 0xffffff00 broadcast 10.0.0.255
inet 172.16.1.200 netmask 0xffffff00 broadcast 172.16.1.255
```

**Your IP is the number after `inet`** (e.g., `192.168.1.100`)

## 📱 Common IP Address Patterns:

- **Home WiFi**: `192.168.1.XXX` or `192.168.0.XXX`
- **Corporate Network**: `10.0.0.XXX` or `172.16.XXX.XXX`
- **Hotspot/Mobile**: Various ranges

## 🔧 Quick Test Your IP:

Once you find your IP, test if it works:

```bash
# Replace 192.168.1.100 with YOUR actual IP:
curl http://192.168.1.100:8001/api/health

# If successful, you'll see backend health response
# If failed, you'll see "Connection refused"
```

## ⚠️ Update React Native Configuration:

Once you have your IP (let's say it's `192.168.1.100`), update your React Native app:

### In apiConfig.js:
```javascript
const ENV_CONFIG = {
  development: {
    API_BASE_URL: 'http://192.168.1.100:8001/api', // Your IP here!
    WS_URL: 'ws://192.168.1.100:8001',
    ENVIRONMENT: 'development'
  }
};
```

### In any .env files:
```bash
API_BASE_URL=http://192.168.1.100:8001/api
REACT_APP_API_URL=http://192.168.1.100:8001/api
```

## 🆘 If Commands Don't Work:

Try these alternative methods:

### Terminal Alternative:
```bash
# Show all network info:
networksetup -listallhardwareports

# Get IP for specific service:
networksetup -getinfo "Wi-Fi"
```

### Using `hostname`:
```bash
hostname -I
```

### Using `route`:
```bash
route -n get default | grep interface
```

## 📋 Step-by-Step Process:

1. **Run the command**: `ifconfig | grep "inet " | grep -v 127.0.0.1`
2. **Look for your IP**: Usually starts with `192.168` or `10.0`
3. **Test the IP**: `curl http://YOUR_IP:8001/api/health`
4. **Update React Native**: Replace all `localhost` with your IP
5. **Restart Metro**: `npx react-native start --reset-cache`

## 🎯 Example Final URLs:

If your IP is `192.168.1.100`, your React Native should use:
- API Base URL: `http://192.168.1.100:8001/api`
- WebSocket URL: `ws://192.168.1.100:8001`
- Health Check: `http://192.168.1.100:8001/api/health`

**Run the commands above and let me know what IP address you get!**
