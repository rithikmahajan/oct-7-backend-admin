#!/usr/bin/env node

/**
 * 🔧 BACKEND SESSION ENHANCEMENT SCRIPT
 * 
 * This script provides code snippets and modifications to enhance
 * the current backend to better support the session management guide.
 */

const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log(`\n${'='.repeat(60)}`, 'cyan');
  log(`${title}`, 'bright');
  log(`${'='.repeat(60)}`, 'cyan');
}

class BackendSessionEnhancer {
  constructor() {
    this.backupDir = './session-enhancement-backups';
    this.enhancementsDir = './session-enhancements';
  }

  init() {
    // Create directories if they don't exist
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir);
    }
    if (!fs.existsSync(this.enhancementsDir)) {
      fs.mkdirSync(this.enhancementsDir);
    }
  }

  generateEnhancedAuthController() {
    logSection('📝 GENERATING ENHANCED AUTH CONTROLLER');
    
    const enhancedLoginController = `
// Enhanced login controller with session management
exports.loginController = async (req, res) => {
    try {
        const { phNo, password } = req.body;
        const existingUser = await User.findOne({ phNo });

        console.log("Existing User", existingUser);

        if (!existingUser) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        if (!existingUser.isVerified) {
            return res.status(403).json(ApiResponse(null, "User is not verified. Please verify your account first.", false, 403));
        }

        const isPasswordValid = await bcrypt.compare(password, existingUser.password);
        if (!isPasswordValid) {
            return res.status(400).json(ApiResponse(null, "Invalid credentials", false, 400));
        }

        // 🆕 ENHANCED: Update session tracking
        existingUser.lastLoginAt = new Date();
        existingUser.loginMethod = 'phone'; // Track login method
        existingUser.lastActivityAt = new Date();
        if (existingUser.sessionCount) {
            existingUser.sessionCount += 1;
        } else {
            existingUser.sessionCount = 1;
        }
        await existingUser.save();

        const userObject = existingUser.toObject();
        delete userObject.password;

        // 🆕 ENHANCED: Include session metadata in token
        const tokenPayload = {
            _id: userObject._id,
            email: userObject.email,
            phNo: userObject.phNo,
            loginMethod: 'phone', // 🆕 Track how user logged in
            sessionStartTime: Date.now(), // 🆕 Session start time
            lastActivityTime: Date.now() // 🆕 Activity tracking
        };

        const token = jwt.sign(tokenPayload, process.env.SECRET_KEY, { expiresIn: "30d" });

        console.log("Generated Token with session data:", token);

        return res.status(200).json(ApiResponse({ 
            token, 
            user: userObject,
            sessionInfo: { // 🆕 Provide session info to frontend
                loginMethod: 'phone',
                sessionStartTime: Date.now(),
                expiresIn: '30d'
            }
        }, "Login successful", true, 200));

    } catch (error) {
        console.error("Error logging in:", error.message);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};`;

    const enhancedFirebaseLogin = `
// Enhanced Firebase login with session tracking
exports.loginFirebase = async (req, res) => {
    const { idToken, loginMethod = 'google' } = req.body; // 🆕 Accept loginMethod
    console.log("Firebase login received with ID token:", idToken);

    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const { uid: firebaseUid, email, name, picture } = decodedToken;
        
        console.log("Decoded Firebase Token:", { firebaseUid, email, name, picture });

        let user = await User.findOne({ firebaseUid });

        if (!user) {
            console.log("Creating new user for Firebase UID:", firebaseUid);
            
            user = new User({
                firebaseUid,
                email: email || '',
                name: name || 'User',
                isVerified: true,
                isEmailVerified: !!email,
                isPhoneVerified: false,
                isProfile: false,
                authProvider: loginMethod, // 🆕 Track auth provider
                lastLoginAt: new Date(), // 🆕 Track login time
                loginMethod: loginMethod, // 🆕 Track login method
                sessionCount: 1 // 🆕 Initialize session count
            });
            await user.save();
            console.log("New user created successfully:", user._id);

            const newUserProfile = new UserProfile({
                user: user._id,
                email: user.email,
            });
            await newUserProfile.save();
        } else {
            console.log("Existing user found:", user._id);
            
            // 🆕 ENHANCED: Update session tracking for existing user
            let hasChanges = false;
            
            if (email && user.email !== email) {
                user.email = email;
                hasChanges = true;
            }
            
            if (name && user.name !== name) {
                user.name = name;
                hasChanges = true;
            }
            
            // Always update session tracking
            user.lastLoginAt = new Date();
            user.loginMethod = loginMethod;
            user.lastActivityAt = new Date();
            if (user.sessionCount) {
                user.sessionCount += 1;
            } else {
                user.sessionCount = 1;
            }
            hasChanges = true;
            
            if (hasChanges) {
                await user.save();
            }
        }

        // 🆕 ENHANCED: Generate token with session metadata
        const tokenPayload = {
            _id: user._id, 
            firebaseUid: user.firebaseUid,
            email: user.email,
            phNo: user.phNo,
            loginMethod: loginMethod, // 🆕 Include login method
            sessionStartTime: Date.now(), // 🆕 Session start time
            lastActivityTime: Date.now() // 🆕 Activity tracking
        };

        const token = jwt.sign(tokenPayload, process.env.SECRET_KEY, { expiresIn: '30d' });

        const userObject = {
            id: user._id,
            firebaseUid: user.firebaseUid,
            email: user.email,
            name: user.name,
            phNo: user.phNo,
            isVerified: user.isVerified,
            isEmailVerified: user.isEmailVerified,
            authProvider: user.authProvider,
            sessionCount: user.sessionCount // 🆕 Include session count
        };

        console.log("Firebase login successful for user:", user._id);

        return res.status(200).json(ApiResponse({ 
            token, 
            user: userObject,
            sessionInfo: { // 🆕 Provide session info to frontend
                loginMethod: loginMethod,
                sessionStartTime: Date.now(),
                expiresIn: '30d'
            }
        }, "Firebase login successful", true, 200));

    } catch (error) {
        console.error("Error during Firebase login:", error);
        return res.status(400).json(ApiResponse(null, error.message, false, 400));
    }
};`;

    const enhancedVerifyOtp = `
// Enhanced OTP verification with session tracking
exports.verifyOtp = async (req, res) => {
    try {
        const { phNo, otp, email } = req.body;
        console.log("phNo", phNo);
        console.log("email", email);

        const user = await User.findOne({ phNo });
        const useremail = await User.findOne({ email });

        if (!user && !useremail) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        const storedOtp = await Otp.findOne({ phNo });
        console.log("storedOtp", storedOtp);

        if (!storedOtp) {
            return res.status(404).json(ApiResponse(null, "OTP not found", false, 404));
        }

        if (storedOtp.expiresAt.getTime() < Date.now()) {
            await Otp.deleteOne({ phNo });
            return res.status(400).json(ApiResponse(null, "OTP has expired", false, 400));
        }

        if (storedOtp.otp !== otp) {
            return res.status(400).json(ApiResponse(null, "Invalid OTP", false, 400));
        }

        // 🆕 ENHANCED: Update session tracking
        const updatedUser = await User.findOneAndUpdate(
            { phNo },
            { 
                $set: { 
                    isVerified: true,
                    lastLoginAt: new Date(), // 🆕 Track login time
                    loginMethod: 'phone', // 🆕 Track login method
                    lastActivityAt: new Date() // 🆕 Track activity
                },
                $inc: { sessionCount: 1 } // 🆕 Increment session count
            },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(500).json(ApiResponse(null, "Failed to update verification status", false, 500));
        }

        const userObject = updatedUser.toObject();
        delete userObject.password;

        // 🆕 ENHANCED: Generate token with session metadata
        const tokenPayload = {
            _id: userObject._id,
            email: userObject.email,
            phNo: userObject.phNo,
            loginMethod: 'phone', // 🆕 Track login method
            sessionStartTime: Date.now(), // 🆕 Session start time
            lastActivityTime: Date.now() // 🆕 Activity tracking
        };

        const token = jwt.sign(tokenPayload, process.env.SECRET_KEY, { expiresIn: "30d" });

        await Otp.deleteOne({ phNo });

        return res.status(200).json(ApiResponse({ 
            token, 
            user: userObject,
            sessionInfo: { // 🆕 Provide session info to frontend
                loginMethod: 'phone',
                sessionStartTime: Date.now(),
                expiresIn: '30d'
            }
        }, "OTP verified successfully", true, 200));

    } catch (error) {
        console.error("Error verifying OTP:", error);
        return res.status(500).json(ApiResponse(null, "Error occurred during OTP verification", false, 500));
    }
};`;

    // Write enhanced controller snippets
    fs.writeFileSync(
      path.join(this.enhancementsDir, 'enhanced-auth-controller-snippets.js'),
      `${enhancedLoginController}\n\n${enhancedFirebaseLogin}\n\n${enhancedVerifyOtp}`
    );

    log('✅ Enhanced auth controller snippets generated', 'green');
    log(`📁 Location: ${this.enhancementsDir}/enhanced-auth-controller-snippets.js`, 'blue');
  }

  generateEnhancedUserModel() {
    logSection('📊 GENERATING ENHANCED USER MODEL');

    const enhancedUserSchema = `
// Enhanced User Schema with session tracking fields
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // Existing fields...
  name: { type: String },
  phNo: { type: String, unique: true, sparse: true },
  email: { type: String, unique: true, sparse: true },
  password: { type: String },
  firebaseUid: { type: String, unique: true, sparse: true },
  isVerified: { type: Boolean, default: false },
  isEmailVerified: { type: Boolean, default: false },
  isPhoneVerified: { type: Boolean, default: false },
  isProfile: { type: Boolean, default: false },
  
  // 🆕 ENHANCED: Session tracking fields
  lastLoginAt: { 
    type: Date, 
    default: Date.now,
    index: true // Index for performance
  },
  loginMethod: { 
    type: String, 
    enum: ['email', 'phone', 'google', 'apple', 'facebook'],
    index: true // Index for analytics
  },
  lastActivityAt: { 
    type: Date, 
    default: Date.now,
    index: true
  },
  sessionCount: { 
    type: Number, 
    default: 0 
  },
  authProvider: { 
    type: String, 
    enum: ['local', 'google', 'apple', 'facebook'],
    default: 'local'
  },
  
  // 🆕 ENHANCED: Multi-device session support (optional)
  activeSessions: [{
    deviceId: String,
    deviceType: String, // 'ios', 'android', 'web'
    lastActivity: { type: Date, default: Date.now },
    ipAddress: String,
    userAgent: String
  }],
  
  // 🆕 ENHANCED: Session preferences
  sessionPreferences: {
    rememberMe: { type: Boolean, default: true },
    sessionTimeout: { type: Number, default: 30 * 24 * 60 * 60 * 1000 }, // 30 days
    allowMultipleDevices: { type: Boolean, default: true }
  }
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// 🆕 ENHANCED: Instance methods for session management
userSchema.methods.updateActivity = function() {
  this.lastActivityAt = new Date();
  return this.save();
};

userSchema.methods.startSession = function(loginMethod, deviceInfo = {}) {
  this.lastLoginAt = new Date();
  this.loginMethod = loginMethod;
  this.lastActivityAt = new Date();
  this.sessionCount = (this.sessionCount || 0) + 1;
  
  // Optional: Track device sessions
  if (deviceInfo.deviceId) {
    this.activeSessions = this.activeSessions || [];
    
    // Remove existing session for this device
    this.activeSessions = this.activeSessions.filter(
      session => session.deviceId !== deviceInfo.deviceId
    );
    
    // Add new session
    this.activeSessions.push({
      deviceId: deviceInfo.deviceId,
      deviceType: deviceInfo.deviceType || 'unknown',
      lastActivity: new Date(),
      ipAddress: deviceInfo.ipAddress,
      userAgent: deviceInfo.userAgent
    });
    
    // Keep only last 5 sessions per user
    if (this.activeSessions.length > 5) {
      this.activeSessions = this.activeSessions
        .sort((a, b) => b.lastActivity - a.lastActivity)
        .slice(0, 5);
    }
  }
  
  return this.save();
};

userSchema.methods.endSession = function(deviceId = null) {
  if (deviceId && this.activeSessions) {
    this.activeSessions = this.activeSessions.filter(
      session => session.deviceId !== deviceId
    );
  } else {
    // End all sessions
    this.activeSessions = [];
  }
  
  return this.save();
};

// 🆕 ENHANCED: Static methods for analytics
userSchema.statics.getActiveUsersCount = function(timeFrame = 24) {
  const cutoff = new Date(Date.now() - (timeFrame * 60 * 60 * 1000));
  return this.countDocuments({ lastActivityAt: { $gte: cutoff } });
};

userSchema.statics.getLoginMethodStats = function() {
  return this.aggregate([
    { $group: { _id: '$loginMethod', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
};

module.exports = mongoose.model('User', userSchema);`;

    fs.writeFileSync(
      path.join(this.enhancementsDir, 'enhanced-user-model.js'),
      enhancedUserSchema
    );

    log('✅ Enhanced user model generated', 'green');
    log(`📁 Location: ${this.enhancementsDir}/enhanced-user-model.js`, 'blue');
  }

  generateSessionMiddleware() {
    logSection('🛡️ GENERATING SESSION MIDDLEWARE');

    const sessionMiddleware = `
// Session Activity Tracking Middleware
const User = require('../models/User');
const jwt = require('jsonwebtoken');

/**
 * Middleware to track user activity and update session information
 */
exports.trackActivity = async (req, res, next) => {
  try {
    // Skip activity tracking for certain endpoints
    const skipPaths = ['/auth/logout', '/health', '/status'];
    if (skipPaths.some(path => req.path.includes(path))) {
      return next();
    }

    // Check if user is authenticated
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(); // Continue without tracking for unauthenticated requests
    }

    const token = authHeader.split(" ")[1];
    
    try {
      const decodedInfo = jwt.verify(token, process.env.SECRET_KEY);
      
      if (decodedInfo && decodedInfo._id) {
        // Update user activity asynchronously (don't block the request)
        setImmediate(async () => {
          try {
            await User.findByIdAndUpdate(decodedInfo._id, {
              lastActivityAt: new Date()
            });
          } catch (error) {
            console.error('Error updating user activity:', error);
          }
        });
      }
    } catch (jwtError) {
      // Token might be expired or invalid, continue without tracking
      console.log('JWT verification failed in activity tracking:', jwtError.message);
    }

    next();
  } catch (error) {
    console.error('Error in activity tracking middleware:', error);
    next(); // Continue even if activity tracking fails
  }
};

/**
 * Enhanced token verification with session validation
 */
exports.verifyTokenWithSession = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token missing, please login again" });
    }

    const token = authHeader.split(" ")[1];
    const decodedInfo = jwt.verify(token, process.env.SECRET_KEY);

    if (!decodedInfo || !decodedInfo._id) {
      return res.status(401).json({ message: "Invalid Token, please login again" });
    }

    // 🆕 ENHANCED: Validate user still exists and is active
    const user = await User.findById(decodedInfo._id);
    if (!user) {
      return res.status(401).json({ 
        message: "User not found, please login again",
        code: 'USER_NOT_FOUND'
      });
    }

    // 🆕 ENHANCED: Check if user is verified
    if (!user.isVerified) {
      return res.status(403).json({ 
        message: "User account not verified",
        code: 'USER_NOT_VERIFIED'
      });
    }

    // 🆕 ENHANCED: Optional session timeout check
    const sessionTimeout = user.sessionPreferences?.sessionTimeout || (30 * 24 * 60 * 60 * 1000);
    const tokenAge = Date.now() - decodedInfo.sessionStartTime;
    
    if (tokenAge > sessionTimeout) {
      return res.status(401).json({ 
        message: "Session expired, please login again",
        code: 'SESSION_EXPIRED'
      });
    }

    // Attach enhanced user info to request
    req.user = {
      ...decodedInfo,
      userData: user.toObject()
    };

    return next();

  } catch (error) {
    console.log("Enhanced JWT Verification Error:", error);

    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ 
        message: "Token expired, please login again",
        code: 'TOKEN_EXPIRED'
      });
    } else if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ 
        message: "Invalid Token, please login again",
        code: 'INVALID_TOKEN'
      });
    } else {
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }
};

/**
 * Session analytics middleware
 */
exports.sessionAnalytics = async (req, res, next) => {
  // Track API usage patterns
  if (req.user && req.user._id) {
    setImmediate(async () => {
      try {
        // Log API usage for analytics (implement as needed)
        console.log(\`User \${req.user._id} accessed \${req.method} \${req.path}\`);
      } catch (error) {
        console.error('Error in session analytics:', error);
      }
    });
  }
  next();
};

module.exports = {
  trackActivity: exports.trackActivity,
  verifyTokenWithSession: exports.verifyTokenWithSession,
  sessionAnalytics: exports.sessionAnalytics
};`;

    fs.writeFileSync(
      path.join(this.enhancementsDir, 'session-middleware.js'),
      sessionMiddleware
    );

    log('✅ Session middleware generated', 'green');
    log(`📁 Location: ${this.enhancementsDir}/session-middleware.js`, 'blue');
  }

  generateSessionRoutes() {
    logSection('🛣️ GENERATING SESSION MANAGEMENT ROUTES');

    const sessionRoutes = `
// Session Management Routes
const express = require('express');
const { verifyToken } = require('../middleware/VerifyToken');
const { verifyTokenWithSession } = require('../middleware/session-middleware');
const User = require('../models/User');
const { ApiResponse } = require('../utils/ApiResponse');

const sessionRouter = express.Router();

/**
 * GET /api/session/status
 * Get current session status and information
 */
sessionRouter.get('/status', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json(ApiResponse(null, "User not found", false, 404));
    }

    const sessionInfo = {
      isActive: true,
      userId: user._id,
      email: user.email,
      phoneNumber: user.phNo,
      loginMethod: user.loginMethod,
      lastLoginAt: user.lastLoginAt,
      lastActivityAt: user.lastActivityAt,
      sessionCount: user.sessionCount,
      authProvider: user.authProvider,
      activeSessions: user.activeSessions?.length || 0
    };

    return res.status(200).json(ApiResponse(sessionInfo, "Session status retrieved", true, 200));
  } catch (error) {
    console.error("Error getting session status:", error);
    return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
  }
});

/**
 * POST /api/session/refresh
 * Refresh session activity (alternative to token refresh)
 */
sessionRouter.post('/refresh', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json(ApiResponse(null, "User not found", false, 404));
    }

    // Update activity timestamp
    await user.updateActivity();

    const sessionInfo = {
      lastActivityAt: user.lastActivityAt,
      isActive: true
    };

    return res.status(200).json(ApiResponse(sessionInfo, "Session refreshed", true, 200));
  } catch (error) {
    console.error("Error refreshing session:", error);
    return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
  }
});

/**
 * GET /api/session/devices
 * Get all active sessions/devices for the user
 */
sessionRouter.get('/devices', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json(ApiResponse(null, "User not found", false, 404));
    }

    const devices = user.activeSessions || [];

    return res.status(200).json(ApiResponse(devices, "Active devices retrieved", true, 200));
  } catch (error) {
    console.error("Error getting active devices:", error);
    return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
  }
});

/**
 * DELETE /api/session/devices/:deviceId
 * Terminate session on specific device
 */
sessionRouter.delete('/devices/:deviceId', verifyToken, async (req, res) => {
  try {
    const { deviceId } = req.params;
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json(ApiResponse(null, "User not found", false, 404));
    }

    await user.endSession(deviceId);

    return res.status(200).json(ApiResponse(null, "Device session terminated", true, 200));
  } catch (error) {
    console.error("Error terminating device session:", error);
    return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
  }
});

/**
 * DELETE /api/session/all
 * Terminate all sessions (logout from all devices)
 */
sessionRouter.delete('/all', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json(ApiResponse(null, "User not found", false, 404));
    }

    await user.endSession(); // End all sessions

    return res.status(200).json(ApiResponse(null, "All sessions terminated", true, 200));
  } catch (error) {
    console.error("Error terminating all sessions:", error);
    return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
  }
});

/**
 * GET /api/session/analytics
 * Get session analytics for the user
 */
sessionRouter.get('/analytics', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json(ApiResponse(null, "User not found", false, 404));
    }

    const analytics = {
      totalSessions: user.sessionCount || 0,
      currentLoginMethod: user.loginMethod,
      authProvider: user.authProvider,
      accountCreated: user.createdAt,
      lastLogin: user.lastLoginAt,
      lastActivity: user.lastActivityAt,
      activeDevices: user.activeSessions?.length || 0
    };

    return res.status(200).json(ApiResponse(analytics, "Session analytics retrieved", true, 200));
  } catch (error) {
    console.error("Error getting session analytics:", error);
    return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
  }
});

module.exports = sessionRouter;

// Usage in main index.js:
// const sessionRoutes = require('./src/routes/SessionRoutes');
// app.use('/api/session', sessionRoutes);`;

    fs.writeFileSync(
      path.join(this.enhancementsDir, 'session-routes.js'),
      sessionRoutes
    );

    log('✅ Session management routes generated', 'green');
    log(`📁 Location: ${this.enhancementsDir}/session-routes.js`, 'blue');
  }

  generateFrontendSessionManager() {
    logSection('📱 GENERATING FRONTEND SESSION MANAGER');

    const frontendSessionManager = `
// Frontend Session Manager Service
// Location: src/services/sessionManager.js

import AsyncStorage from '@react-native-async-storage/async-storage';

class SessionManager {
  static SESSION_KEYS = {
    SESSION_DATA: 'sessionData',
    IS_AUTHENTICATED: 'isAuthenticated',
    USER_TOKEN: 'userToken',
    USER_DATA: 'userData'
  };

  /**
   * Create a new session after successful authentication
   */
  static async createSession(user, loginMethod, token) {
    try {
      const sessionData = {
        isAuthenticated: true,
        userId: user.id || user._id,
        email: user.email,
        phoneNumber: user.phNo || user.phoneNumber,
        displayName: user.name || user.displayName,
        photoURL: user.photoURL,
        loginMethod: loginMethod, // 'email', 'phone', 'google', 'apple'
        sessionStartTime: Date.now(),
        lastActivityTime: Date.now(),
        userData: user
      };

      // Store session data
      await AsyncStorage.multiSet([
        [this.SESSION_KEYS.SESSION_DATA, JSON.stringify(sessionData)],
        [this.SESSION_KEYS.IS_AUTHENTICATED, 'true'],
        [this.SESSION_KEYS.USER_TOKEN, token],
        [this.SESSION_KEYS.USER_DATA, JSON.stringify(user)]
      ]);

      console.log('✅ Session created successfully:', {
        userId: sessionData.userId,
        loginMethod,
        sessionStartTime: new Date(sessionData.sessionStartTime)
      });

      return sessionData;
    } catch (error) {
      console.error('❌ Error creating session:', error);
      throw error;
    }
  }

  /**
   * Check if user is currently authenticated
   */
  static async isAuthenticated() {
    try {
      const isAuth = await AsyncStorage.getItem(this.SESSION_KEYS.IS_AUTHENTICATED);
      return isAuth === 'true';
    } catch (error) {
      console.error('Error checking authentication status:', error);
      return false;
    }
  }

  /**
   * Get current session data
   */
  static async getSessionData() {
    try {
      const sessionDataString = await AsyncStorage.getItem(this.SESSION_KEYS.SESSION_DATA);
      if (sessionDataString) {
        return JSON.parse(sessionDataString);
      }
      return null;
    } catch (error) {
      console.error('Error getting session data:', error);
      return null;
    }
  }

  /**
   * Get current session state
   */
  static async getSessionState() {
    try {
      const sessionData = await this.getSessionData();
      if (!sessionData) {
        return {
          isAuthenticated: false,
          user: null,
          sessionDuration: 0
        };
      }

      const sessionDuration = Date.now() - sessionData.sessionStartTime;
      
      return {
        isAuthenticated: true,
        userId: sessionData.userId,
        email: sessionData.email,
        phoneNumber: sessionData.phoneNumber,
        displayName: sessionData.displayName,
        loginMethod: sessionData.loginMethod,
        sessionDuration: Math.floor(sessionDuration / (1000 * 60)), // minutes
        user: sessionData.userData
      };
    } catch (error) {
      console.error('Error getting session state:', error);
      return { isAuthenticated: false, user: null, sessionDuration: 0 };
    }
  }

  /**
   * Refresh session activity
   */
  static async refreshSession() {
    try {
      const sessionData = await this.getSessionData();
      if (sessionData) {
        sessionData.lastActivityTime = Date.now();
        await AsyncStorage.setItem(
          this.SESSION_KEYS.SESSION_DATA, 
          JSON.stringify(sessionData)
        );
      }
    } catch (error) {
      console.error('Error refreshing session:', error);
    }
  }

  /**
   * Get session duration in minutes
   */
  static async getSessionDuration() {
    try {
      const sessionData = await this.getSessionData();
      if (sessionData && sessionData.sessionStartTime) {
        const duration = Date.now() - sessionData.sessionStartTime;
        return Math.floor(duration / (1000 * 60)); // Convert to minutes
      }
      return 0;
    } catch (error) {
      console.error('Error calculating session duration:', error);
      return 0;
    }
  }

  /**
   * Validate session and check if it's still valid
   */
  static async isSessionValid() {
    try {
      const sessionData = await this.getSessionData();
      if (!sessionData) return false;

      // Check if session has required fields
      if (!sessionData.userId || !sessionData.sessionStartTime) {
        return false;
      }

      // Optional: Check session age (e.g., 30 days)
      const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds
      const sessionAge = Date.now() - sessionData.sessionStartTime;
      
      if (sessionAge > maxAge) {
        console.log('Session expired due to age');
        await this.clearSession();
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error validating session:', error);
      return false;
    }
  }

  /**
   * Clear all session data (logout)
   */
  static async clearSession() {
    try {
      const keysToRemove = [
        this.SESSION_KEYS.SESSION_DATA,
        this.SESSION_KEYS.IS_AUTHENTICATED,
        this.SESSION_KEYS.USER_TOKEN,
        this.SESSION_KEYS.USER_DATA,
        'userToken',
        'adminToken',
        'userData',
        'refreshToken',
        'auth_token',
        'guestSessionId',
        'userAddresses',
        'userPaymentMethods'
      ];

      await AsyncStorage.multiRemove(keysToRemove);
      console.log('✅ Session cleared successfully');
    } catch (error) {
      console.error('❌ Error clearing session:', error);
      throw error;
    }
  }

  /**
   * Debug session status
   */
  static async debugSessionStatus() {
    try {
      const sessionState = await this.getSessionState();
      const sessionDuration = await this.getSessionDuration();
      
      console.log('🔍 SESSION DEBUG INFO:');
      console.log('Authenticated:', sessionState.isAuthenticated);
      console.log('User ID:', sessionState.userId);
      console.log('Email:', sessionState.email);
      console.log('Login Method:', sessionState.loginMethod);
      console.log('Session Duration:', sessionDuration, 'minutes');
      
      return sessionState;
    } catch (error) {
      console.error('Error debugging session:', error);
      return null;
    }
  }

  /**
   * Initialize session on app startup
   */
  static async initializeSession() {
    try {
      const isValid = await this.isSessionValid();
      if (isValid) {
        const sessionState = await this.getSessionState();
        console.log('✅ Session restored for user:', sessionState.email || sessionState.phoneNumber);
        return sessionState;
      } else {
        console.log('ℹ️ No valid session found');
        return null;
      }
    } catch (error) {
      console.error('Error initializing session:', error);
      return null;
    }
  }
}

export default SessionManager;

// Usage Examples:
/*
// In login screens after successful authentication:
await SessionManager.createSession(user, 'email', token);

// In App.js to check for existing session:
const sessionState = await SessionManager.initializeSession();
if (sessionState && sessionState.isAuthenticated) {
  // User has valid session, keep them logged in
  setUser(sessionState.user);
  setIsAuthenticated(true);
}

// In logout functionality:
await SessionManager.clearSession();

// To check authentication status:
const isAuth = await SessionManager.isAuthenticated();

// To refresh session activity:
await SessionManager.refreshSession();
*/`;

    fs.writeFileSync(
      path.join(this.enhancementsDir, 'frontend-session-manager.js'),
      frontendSessionManager
    );

    log('✅ Frontend session manager generated', 'green');
    log(`📁 Location: ${this.enhancementsDir}/frontend-session-manager.js`, 'blue');
  }

  generateImplementationGuide() {
    logSection('📋 GENERATING IMPLEMENTATION GUIDE');

    const implementationGuide = `
# 🚀 SESSION MANAGEMENT IMPLEMENTATION GUIDE

## 📊 Current Status
- ✅ Backend authentication infrastructure is solid
- ✅ All required endpoints exist and work properly
- 🔧 Session enhancements can be added incrementally
- 🔧 Frontend session management needs implementation

## 🎯 Implementation Priority

### CRITICAL (Must Implement)
1. **Frontend Session Manager** - Create persistent user sessions
2. **Login Screen Integration** - Add session creation to all login methods
3. **App Initialization** - Check for existing sessions on startup
4. **Logout Implementation** - Complete session cleanup

### OPTIONAL (Nice to Have)
1. **Enhanced JWT Tokens** - Add loginMethod and session metadata
2. **User Model Updates** - Add session tracking fields
3. **Session Middleware** - Activity tracking and analytics
4. **Session API Routes** - Advanced session management endpoints

## 🔧 Step-by-Step Implementation

### Step 1: Frontend Session Manager (CRITICAL)
\`\`\`bash
# Copy the generated session manager to your frontend project
cp session-enhancements/frontend-session-manager.js /path/to/frontend/src/services/sessionManager.js
\`\`\`

### Step 2: Update Login Screens (CRITICAL)
In each login screen, after successful authentication:

**Email Login (loginaccountemail.js):**
\`\`\`javascript
import SessionManager from '../services/sessionManager';

// After successful login response
const { token, user } = response.data.data;
await SessionManager.createSession(user, 'email', token);
\`\`\`

**Phone/OTP Login (loginaccountmobilenumberverificationcode.js):**
\`\`\`javascript
// After successful OTP verification
await SessionManager.createSession(user, 'phone', token);
\`\`\`

**Google Sign-In:**
\`\`\`javascript
// After successful Google authentication
await SessionManager.createSession(user, 'google', token);
\`\`\`

**Apple Sign-In:**
\`\`\`javascript
// After successful Apple authentication
await SessionManager.createSession(user, 'apple', token);
\`\`\`

### Step 3: Update App.js (CRITICAL)
\`\`\`javascript
import SessionManager from './src/services/sessionManager';

useEffect(() => {
  const initializeApp = async () => {
    try {
      // Initialize YoraaAPI first
      await yoraaAPI.initialize();
      
      // Check for existing session
      const sessionState = await SessionManager.initializeSession();
      
      if (sessionState && sessionState.isAuthenticated) {
        console.log('User session restored:', sessionState.email);
        setUser(sessionState.user);
        setIsAuthenticated(true);
        // Navigate to main app or set initial route
      } else {
        console.log('No existing session found');
        setIsAuthenticated(false);
        // Navigate to login/onboarding
      }
    } catch (error) {
      console.error('Error initializing app:', error);
      setIsAuthenticated(false);
    }
  };

  initializeApp();
}, []);
\`\`\`

### Step 4: Update Logout Functionality (CRITICAL)
In your logout modal or profile screen:

\`\`\`javascript
import SessionManager from '../services/sessionManager';
import auth from '@react-native-firebase/auth';

const handleLogout = async () => {
  try {
    // 1. Sign out from Firebase
    await auth().signOut();
    
    // 2. Call backend logout (optional)
    await yoraaAPI.logoutComplete();
    
    // 3. Clear all session data
    await SessionManager.clearSession();
    
    // 4. Navigate to desired screen
    navigation.navigate('Rewards');
    
    console.log('✅ User logged out successfully');
  } catch (error) {
    console.error('❌ Error during logout:', error);
  }
};
\`\`\`

## 🔧 Optional Backend Enhancements

### Enhancement 1: Add Session Metadata to JWT Tokens
Update the token generation in your auth controllers:

\`\`\`javascript
// In loginController, loginFirebase, verifyOtp
const tokenPayload = {
  _id: user._id,
  email: user.email,
  phNo: user.phNo,
  loginMethod: 'email', // or 'phone', 'google', 'apple'
  sessionStartTime: Date.now(),
  lastActivityTime: Date.now()
};

const token = jwt.sign(tokenPayload, process.env.SECRET_KEY, { expiresIn: '30d' });
\`\`\`

### Enhancement 2: Update User Model
Add session tracking fields to your User schema:

\`\`\`javascript
// Add to User schema
lastLoginAt: { type: Date, default: Date.now },
loginMethod: { type: String, enum: ['email', 'phone', 'google', 'apple'] },
lastActivityAt: { type: Date, default: Date.now },
sessionCount: { type: Number, default: 0 },
\`\`\`

### Enhancement 3: Add Session Routes
\`\`\`javascript
// In index.js
const sessionRoutes = require('./src/routes/SessionRoutes');
app.use('/api/session', sessionRoutes);
\`\`\`

## 🧪 Testing Your Implementation

### Test Session Persistence:
1. Login with any method
2. Close the app completely
3. Reopen the app
4. ✅ User should still be logged in

### Test All Login Methods:
1. Test email + password login
2. Test phone + OTP login
3. Test Google Sign-In
4. Test Apple Sign-In
5. ✅ All should create persistent sessions

### Test Logout:
1. Login with any method
2. Go to profile/logout
3. Tap logout and confirm
4. ✅ Should clear session and navigate to Rewards
5. ✅ Reopen app → should require login again

## 🚀 Deployment Checklist

### Frontend:
- [ ] SessionManager service implemented
- [ ] All login screens updated
- [ ] App.js session initialization added
- [ ] Logout functionality updated
- [ ] Tested on both iOS and Android

### Backend (Optional):
- [ ] JWT tokens include session metadata
- [ ] User model updated with session fields
- [ ] Session routes added (if needed)
- [ ] Activity tracking middleware (if needed)

### Testing:
- [ ] Session persistence works across app restarts
- [ ] All 4 login methods create sessions
- [ ] Logout completely clears sessions
- [ ] No memory leaks or storage issues

## 🎯 Success Metrics

Once implemented successfully, users should experience:
- ✅ Stay logged in after closing/reopening app
- ✅ Seamless authentication across all login methods
- ✅ Complete logout when they choose to sign out
- ✅ Fast app startup (no unnecessary re-authentication)
- ✅ Consistent user experience across devices

## 🔍 Debugging Tips

Use the SessionManager debug method:
\`\`\`javascript
// Add this to any screen for debugging
useEffect(() => {
  SessionManager.debugSessionStatus();
}, []);
\`\`\`

Check AsyncStorage contents:
\`\`\`javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

const debugStorage = async () => {
  const keys = await AsyncStorage.getAllKeys();
  const items = await AsyncStorage.multiGet(keys);
  console.log('AsyncStorage contents:', items);
};
\`\`\`

## 📞 Support

If you encounter issues:
1. Check the console logs for session debug info
2. Verify AsyncStorage contents
3. Test each login method individually
4. Ensure backend endpoints are responding correctly
5. Check network connectivity and API responses

The backend is ready and waiting - just implement the frontend session management and you'll have the complete system working!`;

    fs.writeFileSync(
      path.join(this.enhancementsDir, 'IMPLEMENTATION_GUIDE.md'),
      implementationGuide
    );

    log('✅ Implementation guide generated', 'green');
    log(`📁 Location: ${this.enhancementsDir}/IMPLEMENTATION_GUIDE.md`, 'blue');
  }

  generateSummaryReport() {
    logSection('📋 GENERATING SUMMARY REPORT');

    log('\n🎯 BACKEND SESSION ENHANCEMENT COMPLETE!', 'bright');
    log('\nGenerated files:', 'green');
    log('📁 session-enhancements/', 'blue');
    log('  ├── enhanced-auth-controller-snippets.js', 'reset');
    log('  ├── enhanced-user-model.js', 'reset');
    log('  ├── session-middleware.js', 'reset');
    log('  ├── session-routes.js', 'reset');
    log('  ├── frontend-session-manager.js', 'reset');
    log('  └── IMPLEMENTATION_GUIDE.md', 'reset');

    log('\n🚀 NEXT STEPS:', 'bright');
    log('1. Review the IMPLEMENTATION_GUIDE.md for step-by-step instructions', 'yellow');
    log('2. Copy frontend-session-manager.js to your frontend project', 'yellow');
    log('3. Update your login screens to create sessions', 'yellow');
    log('4. Update App.js to initialize sessions', 'yellow');
    log('5. Update logout functionality to clear sessions', 'yellow');

    log('\n✅ BACKEND STATUS:', 'green');
    log('Your backend is already well-prepared for session management!', 'green');
    log('The optional enhancements can be added incrementally.', 'green');

    log('\n🎯 CRITICAL PRIORITY: Implement frontend session management', 'red');
    log('This is where the main work is needed for the complete solution.', 'reset');
  }

  async run() {
    log('🔧 BACKEND SESSION ENHANCEMENT GENERATOR', 'bright');
    log('Generating enhanced session management code and guides...', 'reset');

    this.init();
    this.generateEnhancedAuthController();
    this.generateEnhancedUserModel();
    this.generateSessionMiddleware();
    this.generateSessionRoutes();
    this.generateFrontendSessionManager();
    this.generateImplementationGuide();
    this.generateSummaryReport();

    log('\n🎉 All enhancements generated successfully!', 'green');
    log('Check the session-enhancements/ directory for all files.', 'blue');
  }
}

// Run the enhancer if this script is executed directly
if (require.main === module) {
  const enhancer = new BackendSessionEnhancer();
  enhancer.run().catch((error) => {
    console.error('❌ Enhancement generation failed:', error.message);
    process.exit(1);
  });
}

module.exports = BackendSessionEnhancer;
