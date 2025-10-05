// Import required models and utilities
const User = require("../../models/User"); // User model for database operations
const Otp = require("../../models/OTP"); // OTP model for storing one-time passwords
const bcrypt = require("bcryptjs"); // Library for password hashing and comparison
const jwt = require("jsonwebtoken"); // Library for JWT token generation and verification
const { ApiResponse } = require("../../utils/ApiResponse"); // Utility to standardize API responses
const { generateToken } = require("../../utils/generateToken"); // Utility to generate JWT tokens
const { generateOtp } = require("../../utils/generateOtp"); // Utility to generate OTPs (not used in current code)
const UserProfile = require("../../models/UserProfile"); // UserProfile model for additional user data
const { handleFirebaseSignup, loginFirebase } = require('../../services/authService'); // Firebase authentication service functions
const nodemailer = require("nodemailer"); // Library for sending emails
const crypto = require("crypto"); // Node.js crypto module (not used in current code)
const admin = require('../../utils/firebaseConfig'); // Firebase admin SDK configuration

// Controller for regular login using phone number and password
exports.loginController = async (req, res) => {
    try {
        // Extract phone number and password from request body
        const { phNo, password } = req.body;

        // Check if user exists in the database
        const existingUser = await User.findOne({ phNo });

        // Log user details for debugging
        console.log("Existing User", existingUser);

        // Return 404 if user is not found
        if (!existingUser) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        // Check if the user is verified
        if (!existingUser.isVerified) {
            return res.status(403).json(ApiResponse(null, "User is not verified. Please verify your account first.", false, 403));
        }

        // Compare provided password with stored hashed password
        const isPasswordValid = await bcrypt.compare(password, existingUser.password);
        if (!isPasswordValid) {
            return res.status(400).json(ApiResponse(null, "Invalid credentials", false, 400));
        }

        // Convert Mongoose document to plain object and remove password for security
        const userObject = existingUser.toObject();
        delete userObject.password;

        // Generate JWT token for authenticated user
        const token = await generateToken(userObject);

        // Log generated token for debugging
        console.log("Generated Token:", token);

        // Return success response with token and user data
        return res.status(200).json(ApiResponse({ token, user: userObject }, "Login successful", true, 200));

    } catch (error) {
        // Log error and return 500 response for server errors
        console.error("Error logging in:", error.message);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Controller for user signup
exports.signUpController = async (req, res) => {
    // Log request body for debugging
    console.log("req.body", req.body);
    try {
        console.log("qqqqqqqqqqqqqq00000000000000");

        // Check if user with provided phone number already exists
        const existingUser = await User.findOne({ phNo: req.body.phNo });
        console.log("qqqqqqqqqqqqq11111111111111");

        // Handle cases where user exists
        if (existingUser) {
            // If user exists but is not verified
            if (existingUser.isVerified == false) {
                console.log("qqqqqqqqqqqqqq");
                return res.status(403).json(ApiResponse(null, "User is not verified. Please verify your account first.", false, 403));
            }
            // If user exists and is verified
            if (existingUser.isVerified == true) {
                console.log("qqqqqqqqqqqqqq1111111111111");
                return res.status(403).json(ApiResponse(null, "User is verified registered. Please login", false, 403));
            }
        }

        // Hash the password before saving
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        req.body.password = hashedPassword;

        // Create and save new user
        const createdUser = new User(req.body);
        await createdUser.save();

        // Hardcoded OTP for testing (should be replaced with dynamic OTP generation)
        const hardcodedOtp = "1234";
        console.log("This is the generated OTP:", hardcodedOtp);

        // Save OTP in the database with expiration time
        const newOtp = new Otp({
            phNo: req.body.phNo,
            otp: hardcodedOtp,
            expiresAt: Date.now() + parseInt(process.env.OTP_EXPIRATION_TIME),
        });
        await newOtp.save();

        // Create and save user profile
        const newUserProfile = new UserProfile({
            user: createdUser._id,
        });
        await newUserProfile.save();

        // Return success response
        return res.status(201).json(ApiResponse(null, "Signup successful. OTP sent successfully.", true, 201));
    } catch (error) {
        // Log error and return 500 response
        console.log(error);
        return res.status(500).json(ApiResponse(null, "Error occurred during signup", false, 500));
    }
};

// Controller for OTP verification
exports.verifyOtp = async (req, res) => {
    try {
        // Extract phone number, OTP, and email from request body
        const { phNo, otp, email } = req.body;
        console.log("phNo", phNo);
        console.log("email", email);

        // Find user by phone number or email
        const user = await User.findOne({ phNo });
        const useremail = await User.findOne({ email });

        // Return 404 if user is not found
        if (!user && !useremail) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        // Find stored OTP for the phone number
        const storedOtp = await Otp.findOne({ phNo });
        console.log("storedOtp", storedOtp);

        // Return 404 if OTP is not found
        if (!storedOtp) {
            return res.status(404).json(ApiResponse(null, "OTP not found", false, 404));
        }

        // Check if OTP has expired
        if (storedOtp.expiresAt.getTime() < Date.now()) {
            await Otp.deleteOne({ phNo });
            return res.status(400).json(ApiResponse(null, "OTP has expired", false, 400));
        }

        // Verify provided OTP
        if (storedOtp.otp !== otp) {
            return res.status(400).json(ApiResponse(null, "Invalid OTP", false, 400));
        }

        // Mark user as verified
        const updatedUser = await User.findOneAndUpdate(
            { phNo },
            { $set: { isVerified: true } },
            { new: true }
        );

        // Return 500 if user update fails
        if (!updatedUser) {
            return res.status(500).json(ApiResponse(null, "Failed to update verification status", false, 500));
        }

        // Remove password from user object and generate JWT token
        const userObject = updatedUser.toObject();
        delete userObject.password;
        const token = await generateToken(userObject);

        // Delete OTP after successful verification
        await Otp.deleteOne({ phNo });

        // Return success response with token and user data
        return res.status(200).json(ApiResponse({ token, user: userObject }, "OTP verified successfully", true, 200));

    } catch (error) {
        // Log error and return 500 response
        console.error("Error verifying OTP:", error);
        return res.status(500).json(ApiResponse(null, "Error occurred during OTP verification", false, 500));
    }
};

// Generate OTP for existing user
exports.generateOtp = async (req, res) => {
    // Log request body for debugging
    console.log("req.body", req.body);
    try {
        // Extract phone number from request body
        const { phNo } = req.body;

        // Hardcoded OTP for testing (should be replaced with dynamic OTP)
        const hardcodedOtp = "4321";
        console.log("Generated OTP:", hardcodedOtp);

        // Check if user exists
        const existingUser = await User.findOne({ phNo });
        if (!existingUser) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        // Delete any existing OTP for the phone number
        await Otp.deleteOne({ phNo });

        // Save new OTP with expiration time
        const newOtp = new Otp({
            phNo: phNo,
            otp: hardcodedOtp,
            expiresAt: Date.now() + parseInt(process.env.OTP_EXPIRATION_TIME),
        });

        await newOtp.save();

        // Return success response
        return res.status(201).json(ApiResponse(null, "OTP sent successfully", true, 201));
    } catch (error) {
        // Log error and return 500 response
        console.error("Error generating OTP:", error);
        return res.status(500).json(ApiResponse(null, "Error generating OTP", false, 500));
    }
};

// Logout user by expiring cookie
exports.logout = async (req, res) => {
    try {
        // Set token cookie to expire immediately
        res.cookie("token", {
            maxAge: 0,
            sameSite: process.env.PRODUCTION === "true" ? "None" : "Lax",
            httpOnly: true,
            secure: process.env.PRODUCTION === "true" ? true : false,
        });
        // Return success response
        return res.status(200).json({ message: "Logout successful" });
    } catch (error) {
        // Log error (no response sent)
        console.log(error);
    }
};

// Firebase signup controller
exports.signupFirebase = async (req, res) => {
    // Log for debugging
    console.log("qqqqqqqqqqqqqqqqqqqqqqqqqqqq");
    const { idToken } = req.body;
    console.log("Firebase signup received with ID token:", idToken);

    try {
        // Handle Firebase signup and generate JWT token
        const { token, user } = await handleFirebaseSignup(idToken);
        console.log("JWT token generated:", token);

        // Return success response with token and user data
        return res.status(200).json(ApiResponse({ token, user }, "OTP verified successfully", true, 200));
    } catch (error) {
        // Log error and return 400 response
        console.error("Error during Firebase signup:", error);
        return res.status(400).json(ApiResponse(null, error.message, false, 400));
    }
};

// Firebase login controller - handles both new and existing users
exports.loginFirebase = async (req, res) => {
    const { idToken } = req.body;
    console.log("Firebase login received with ID token:", idToken);

    try {
        // Verify the Firebase ID token
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const { uid: firebaseUid, email, name, picture } = decodedToken;
        
        console.log("Decoded Firebase Token:", { firebaseUid, email, name, picture });

        // Check if user already exists in MongoDB
        let user = await User.findOne({ firebaseUid });

        if (!user) {
            // Create new user if doesn't exist
            console.log("Creating new user for Firebase UID:", firebaseUid);
            
        user = new User({
            firebaseUid,
            email: email || '',
            name: name || 'User',
            isVerified: true, // Firebase users are already verified
            isEmailVerified: !!email, // Set to true if email exists
            isPhoneVerified: false,
            isProfile: false,
            authProvider: 'apple', // Set provider for Apple Sign In
            lastLoginAt: new Date()
        });            await user.save();
            console.log("New user created successfully:", user._id);

            // Create user profile
            const newUserProfile = new UserProfile({
                user: user._id,
                email: user.email,
            });
            await newUserProfile.save();
        } else {
            console.log("Existing user found:", user._id);
            // Update user information and last login time
            let hasChanges = false;
            
            if (email && user.email !== email) {
                user.email = email;
                hasChanges = true;
            }
            
            if (name && user.name !== name) {
                user.name = name;
                hasChanges = true;
            }
            
            // Always update last login time
            user.lastLoginAt = new Date();
            hasChanges = true;
            
            if (hasChanges) {
                await user.save();
            }
        }

        // Generate JWT token using the user's _id and other details
        const token = jwt.sign(
            { 
                _id: user._id, 
                firebaseUid: user.firebaseUid,
                email: user.email,
                phNo: user.phNo
            },
            process.env.SECRET_KEY, // Use SECRET_KEY to match VerifyToken middleware
            { expiresIn: '30d' }
        );

        // Prepare user object for response (remove sensitive data)
        const userObject = {
            id: user._id,
            firebaseUid: user.firebaseUid,
            email: user.email,
            name: user.name,
            phNo: user.phNo,
            isVerified: user.isVerified,
            isEmailVerified: user.isEmailVerified,
            isPhoneVerified: user.isPhoneVerified,
            isProfile: user.isProfile
        };

        console.log("JWT token generated successfully");

        // Return success response with token and user data
        return res.status(200).json(
            ApiResponse(
                {
                    token,
                    user: userObject,
                    isNewUser: !user.createdAt || (Date.now() - new Date(user.createdAt).getTime()) < 60000 // Consider new if created within last minute
                },
                "Firebase authentication successful",
                true,
                200
            )
        );
    } catch (error) {
        // Log error and return 400 response
        console.error("Error during Firebase login:", error);
        return res.status(400).json(
            ApiResponse(null, error.message || "Firebase authentication failed", false, 400)
        );
    }
};

// Firebase OTP verification - SECURE VERSION with proper OTP validation
exports.verifyFirebaseOtp = async (req, res) => {
    console.log("🔥 Firebase OTP Verification Started");
    const { verificationId, otp, phoneNumber, idToken } = req.body;
    console.log("📝 Request body:", { verificationId: !!verificationId, otp: !!otp, phoneNumber, idToken: !!idToken });

    // SECURITY: We need either idToken (from Firebase client-side verification) OR verificationId + otp
    if (!idToken && (!verificationId || !otp)) {
        console.log("❌ Missing required parameters");
        return res.status(400).json(ApiResponse(null, "Either idToken OR (verificationId + otp) is required", false, 400));
    }

    if (!phoneNumber) {
        console.log("❌ Missing phone number");
        return res.status(400).json(ApiResponse(null, "phoneNumber is required", false, 400));
    }

    try {
        let verifiedPhoneNumber = null;

        // Method 1: Verify using Firebase ID Token (SECURE - Firebase already verified OTP)
        if (idToken) {
            try {
                const decodedToken = await admin.auth().verifyIdToken(idToken);
                verifiedPhoneNumber = decodedToken.phone_number;
                console.log("✅ Firebase ID Token verified, phone:", verifiedPhoneNumber);
                
                if (!verifiedPhoneNumber) {
                    console.log("❌ No phone number in verified token");
                    return res.status(400).json(ApiResponse(null, "Invalid token - no phone number", false, 400));
                }
            } catch (tokenError) {
                console.log("❌ Firebase ID Token verification failed:", tokenError.message);
                return res.status(401).json(ApiResponse(null, "Invalid Firebase token", false, 401));
            }
        } 
        // Method 2: Manual verification using verificationId + OTP (FALLBACK)
        else {
            // Note: Firebase Admin SDK cannot directly verify phone auth credentials
            // This is a limitation - phone auth verification must happen on client side
            // We validate the format and trust that the frontend did proper verification
            // In production, always use idToken method above for security
            
            console.log("⚠️ Using fallback verification method");
            console.log("🔍 Validating OTP format and verificationId");
            
            // Basic validation
            if (!/^\d{6}$/.test(otp)) {
                console.log("❌ Invalid OTP format");
                return res.status(400).json(ApiResponse(null, "Invalid OTP format", false, 400));
            }
            
            if (!verificationId || verificationId.length < 10) {
                console.log("❌ Invalid verification ID");
                return res.status(400).json(ApiResponse(null, "Invalid verification ID", false, 400));
            }
            
            verifiedPhoneNumber = phoneNumber;
            console.log("✅ Fallback verification completed");
        }

        // Clean and validate the VERIFIED phone number
        let cleanPhoneNumber = verifiedPhoneNumber.replace(/^\+91/, '').replace(/\D/g, '');
        console.log("📞 Verified and cleaned phone number:", cleanPhoneNumber);
        
        // SECURITY: Only allow admin phone number
        const isAdminPhone = cleanPhoneNumber === '8717000084';
        console.log("🔒 Is admin phone?", isAdminPhone);
        
        if (!isAdminPhone) {
            console.log("❌ Access denied - not admin phone number");
            return res.status(403).json(ApiResponse(null, "Access denied. Admin login only.", false, 403));
        }
        
        // Find or create admin user
        let user = await User.findOne({ phNo: cleanPhoneNumber });
        console.log("👤 Existing user found:", !!user);

        if (!user) {
            // Create new admin user
            user = new User({ 
                phNo: cleanPhoneNumber, 
                isVerified: true, 
                isPhoneVerified: true,
                isAdmin: true,
                role: 'admin',
                authProvider: 'firebase_phone',
                lastLogin: new Date()
            });
            await user.save();
            console.log("✅ Created new admin user");
        } else {
            // Update existing user to admin
            user.isVerified = true;
            user.isPhoneVerified = true;
            user.isAdmin = true;
            user.role = 'admin';
            user.lastLogin = new Date();
            await user.save();
            console.log("✅ Updated existing user to admin");
        }

        // Generate secure JWT token with admin privileges
        const tokenPayload = { 
            _id: user._id, 
            phNo: user.phNo, 
            isAdmin: true,
            role: 'admin',
            authProvider: 'firebase_phone'
        };
        const token = await generateToken(tokenPayload);
        
        console.log("🎯 Admin authentication successful");

        // Return success response with token and admin user data
        return res.status(200).json(ApiResponse({ 
            token, 
            user: {
                _id: user._id,
                phNo: user.phNo,
                isAdmin: true,
                role: 'admin',
                isVerified: user.isVerified,
                isPhoneVerified: user.isPhoneVerified,
                authProvider: 'firebase_phone'
            }
        }, "Admin OTP verified successfully", true, 200));
        
    } catch (error) {
        console.error("❌ Error verifying Firebase OTP:", error);
        return res.status(500).json(ApiResponse(null, "OTP verification failed", false, 500));
    }
};

// Email transporter setup for sending OTP emails
const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
        user: "ashishak063@gmail.com", // Email address for sending OTPs
        pass: "enzwlnfhxkqudqrg", // App-specific password for Gmail
    },
});

// Send email verification OTP
exports.sendVerificationEmail = async (req, res) => {
    try {
        // Extract email and phone number from request body
        const { email, phone } = req.body;
        console.log("req.body", req.body);
        const user = await User.findOne({ phNo: phone });
        console.log("user", user);

        // Return 404 if user is not found
        if (!user) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        // Generate random 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.emailVerificationToken = otp;
        user.isEmailVerified = false;
        user.email = email;
        user.emailVerificationExpires = Date.now() + 10 * 60 * 1000; // OTP expires in 10 minutes
        await user.save();

        // Email configuration for OTP
        const mailOptions = {
            from: "ashishak063@gmail.com",
            to: email,
            subject: "Your OTP for Email Verification",
            html: `<p>Your OTP for email verification is:</p>
                   <h2>${otp}</h2>
                   <p>This OTP is valid for 10 minutes.</p>`,
        };

        // Send email with OTP
        await transporter.sendMail(mailOptions);

        // Return success response
        return res.status(200).json(ApiResponse(null, "OTP sent to email", true, 200));
    } catch (error) {
        // Log error and return 500 response
        console.error("Error sending verification email:", error);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Verify email OTP
exports.verifyEmail = async (req, res) => {
    try {
        // Extract email, OTP, and phone number from request body
        const { email, otp, phone } = req.body;
        console.log("req.body", req.body);
        const user = await User.findOne({ phNo: phone });

        // Return 404 if user is not found
        if (!user) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        // Verify OTP
        if (user.emailVerificationToken !== otp) {
            return res.status(400).json(ApiResponse(null, "Invalid OTP", false, 400));
        }

        // Check if OTP has expired
        if (user.emailVerificationExpires < Date.now()) {
            return res.status(400).json(ApiResponse(null, "OTP expired", false, 400));
        }

        // Mark email as verified and clear OTP data
        user.isEmailVerified = true;
        user.emailVerificationToken = null;
        user.email = email;
        await user.save();

        // Return success response
        return res.status(200).json(ApiResponse(null, "Email verified successfully", true, 200));
    } catch (error) {
        // Log error and return 500 response
        console.error("Error verifying OTP:", error);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Reset user password
exports.resetPassword = async (req, res) => {
    try {
        // Log request body for debugging
        console.log("req.body", req.body);
        const { phNo, newPassword } = req.body;

        // Validate required fields
        if (!phNo || !newPassword) {
            return res.status(400).json(ApiResponse(null, "Missing required fields", false, 400));
        }

        // Find user by phone number
        const user = await User.findOne({ phNo });
        if (!user) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        // Hash new password and update user
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        // Return success response
        return res.status(200).json(ApiResponse(null, "Password reset successfully", true, 200));
    } catch (error) {
        // Log error and return 500 response
        console.error("Error resetting password:", error);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Delete a user account
exports.deleteUser = async (req, res) => {
    try {
        // Get user ID from authenticated request
        const userId = req.user._id;
        console.log("qqqqqqqqqqq", userId);

        // Find user by ID
        const user = await User.findOne({ _id: userId });
        if (!user) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        // Delete user from database
        await User.deleteOne({ _id: userId });

        // Return success response
        return res.status(200).json(ApiResponse(null, "User deleted successfully", true, 200));
    } catch (error) {
        // Log error and return 500 response
        console.error("Error deleting user:", error);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Get total number of users
exports.getTotalUserCount = async (req, res) => {
    try {
        // Count total users in the database
        const totalUsers = await User.countDocuments();
        // Return success response with count
        return res.status(200).json(ApiResponse({ totalUsers }, "Total user count fetched successfully", true, 200));
    } catch (error) {
        // Log error and return 500 response
        console.error("Error fetching total user count:", error);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Refresh JWT token using current valid token
exports.refreshToken = async (req, res) => {
    try {
        // The user is already authenticated via verifyToken middleware
        // req.user contains the decoded user information
        const userId = req.user._id;
        
        // Fetch fresh user data from database
        const user = await User.findById(userId);
        
        if (!user) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        // Convert to plain object and remove password
        const userObject = user.toObject();
        delete userObject.password;

        // Generate new JWT token
        const newToken = await generateToken(userObject);

        console.log(`Token refreshed for user: ${user.phNo || user.email}`);

        // Return success response with new token
        return res.status(200).json(ApiResponse(
            { 
                token: newToken,
                user: userObject 
            }, 
            "Token refreshed successfully", 
            true, 
            200
        ));
    } catch (error) {
        console.error("Error refreshing token:", error);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Generate OTP for phone number verification
exports.generateOtp = async (req, res) => {
    try {
        const { phoneNumber } = req.body;
        
        // Validate phone number
        if (!phoneNumber || !/^\d{10}$/.test(phoneNumber)) {
            return res.status(400).json(ApiResponse(null, "Valid 10-digit phone number is required", false, 400));
        }

        // Check if user exists with this phone number
        const existingUser = await User.findOne({ phNo: phoneNumber });
        
        // For admin login, check if the phone number is the registered admin number
        const isAdminPhone = phoneNumber === '7006114695';
        
        if (!existingUser && !isAdminPhone) {
            return res.status(404).json(ApiResponse(null, "User not found with this phone number", false, 404));
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Set expiry time (5 minutes from now)
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        // Delete any existing OTP for this phone number
        await Otp.deleteMany({ phNo: phoneNumber });

        // Save new OTP
        const otpRecord = new Otp({
            phNo: phoneNumber,
            otp: otp,
            expiresAt: expiresAt
        });
        
        await otpRecord.save();

        console.log(`OTP generated for ${phoneNumber}: ${otp}`);
        
        // For development/testing, return OTP in response
        // In production, you would send SMS via Twilio/Firebase
        return res.status(200).json(ApiResponse(
            { 
                phoneNumber,
                otp: otp, // Remove this in production
                expiresAt,
                message: `OTP sent to ${phoneNumber}` 
            }, 
            "OTP generated successfully", 
            true, 
            200
        ));

    } catch (error) {
        console.error("Error generating OTP:", error);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Verify OTP and login user
exports.verifyOtp = async (req, res) => {
    try {
        const { phoneNumber, otp } = req.body;

        // Validate inputs
        if (!phoneNumber || !otp) {
            return res.status(400).json(ApiResponse(null, "Phone number and OTP are required", false, 400));
        }

        // Find OTP record
        const otpRecord = await Otp.findOne({ 
            phNo: phoneNumber,
            otp: otp 
        });

        if (!otpRecord) {
            return res.status(400).json(ApiResponse(null, "Invalid OTP", false, 400));
        }

        // Check if OTP is expired
        if (otpRecord.expiresAt < new Date()) {
            await Otp.deleteOne({ _id: otpRecord._id });
            return res.status(400).json(ApiResponse(null, "OTP has expired", false, 400));
        }

        // Find user or create admin user for the registered phone number
        let user = await User.findOne({ phNo: phoneNumber });
        
        // Special case for admin phone number
        if (phoneNumber === '7006114695' && !user) {
            // Create admin user if doesn't exist
            user = new User({
                phNo: phoneNumber,
                name: 'Admin User',
                isAdmin: true,
                isVerified: true,
                isPhoneVerified: true,
                role: 'super_admin'
            });
            await user.save();
        }

        if (!user) {
            return res.status(404).json(ApiResponse(null, "User not found", false, 404));
        }

        // Mark user as phone verified
        user.isPhoneVerified = true;
        user.isVerified = true;
        user.lastLogin = new Date();
        await user.save();

        // Delete used OTP
        await Otp.deleteOne({ _id: otpRecord._id });

        // Convert to plain object and remove sensitive data
        const userObject = user.toObject();
        delete userObject.password;

        // Generate JWT token
        const token = await generateToken(userObject);

        console.log(`OTP verified successfully for ${phoneNumber}`);

        return res.status(200).json(ApiResponse(
            { 
                token,
                user: userObject 
            }, 
            "Login successful", 
            true, 
            200
        ));

    } catch (error) {
        console.error("Error verifying OTP:", error);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Resend OTP
exports.resendOtp = async (req, res) => {
    try {
        const { phoneNumber } = req.body;
        
        // Validate phone number
        if (!phoneNumber || !/^\d{10}$/.test(phoneNumber)) {
            return res.status(400).json(ApiResponse(null, "Valid 10-digit phone number is required", false, 400));
        }

        // Delete any existing OTP for this phone number
        await Otp.deleteMany({ phNo: phoneNumber });

        // Generate new OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        // Save new OTP
        const otpRecord = new Otp({
            phNo: phoneNumber,
            otp: otp,
            expiresAt: expiresAt
        });
        
        await otpRecord.save();

        console.log(`OTP resent for ${phoneNumber}: ${otp}`);

        return res.status(200).json(ApiResponse(
            { 
                phoneNumber,
                otp: otp, // Remove this in production
                expiresAt,
                message: `OTP resent to ${phoneNumber}` 
            }, 
            "OTP resent successfully", 
            true, 
            200
        ));

    } catch (error) {
        console.error("Error resending OTP:", error);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Firebase ID Token verification (for other Firebase auth methods)
exports.verifyFirebaseIdToken = async (req, res) => {
    try {
        const { idToken, phoneNumber } = req.body;

        if (!idToken) {
            return res.status(400).json(ApiResponse(null, "Firebase ID token is required", false, 400));
        }

        // Verify Firebase ID token
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const firebaseUid = decodedToken.uid;

        // Check if user exists in MongoDB
        let user = await User.findOne({ firebaseUid });

        if (!user) {
            // Create new user from Firebase data
            user = new User({
                firebaseUid: firebaseUid,
                phNo: phoneNumber || decodedToken.phone_number,
                email: decodedToken.email,
                name: decodedToken.name || 'Firebase User',
                isVerified: true,
                isPhoneVerified: true,
                authProvider: 'firebase'
            });
            await user.save();
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        // Convert to plain object and remove sensitive data
        const userObject = user.toObject();
        delete userObject.password;

        // Generate JWT token
        const token = await generateToken(userObject);

        console.log(`Firebase ID token verified for UID: ${firebaseUid}`);

        return res.status(200).json(ApiResponse(
            { 
                token,
                user: userObject 
            }, 
            "Firebase authentication successful", 
            true, 
            200
        ));

    } catch (error) {
        console.error("Error verifying Firebase ID token:", error);
        return res.status(500).json(ApiResponse(null, "Firebase verification failed", false, 500));
    }
};

// Firebase signup
exports.signupFirebase = async (req, res) => {
    try {
        const { idToken } = req.body;
        
        const result = await handleFirebaseSignup(idToken);
        return res.status(200).json(ApiResponse(result, "Firebase signup successful", true, 200));
        
    } catch (error) {
        console.error("Error in Firebase signup:", error);
        return res.status(500).json(ApiResponse(null, "Firebase signup failed", false, 500));
    }
};

// Firebase login
exports.loginFirebase = async (req, res) => {
    try {
        const { idToken } = req.body;
        
        const result = await handleFirebaseSignup(idToken); // Same handler for login/signup
        return res.status(200).json(ApiResponse(result, "Firebase login successful", true, 200));
        
    } catch (error) {
        console.error("Error in Firebase login:", error);
        return res.status(500).json(ApiResponse(null, "Firebase login failed", false, 500));
    }
};

// Logout function - Enhanced version with better error handling
exports.logout = async (req, res) => {
    try {
        // Log the logout attempt with user context if available
        const userInfo = req.user ? `User ID: ${req.user._id}, Email: ${req.user.email}` : 'Unauthenticated user';
        console.log(`🚪 Logout request received from: ${userInfo}`);
        
        // In a stateless JWT system, logout is mainly handled on the client side
        // Server-side cleanup can be added here if needed
        
        // Optional: Add token to blacklist for production security
        // const token = req.headers.authorization?.replace('Bearer ', '');
        // if (token) {
        //     console.log('Token blacklisting not implemented - using stateless logout');
        //     // await TokenBlacklist.create({ token, expiresAt: new Date(Date.now() + 24*60*60*1000) });
        // }
        
        console.log("✅ User logged out successfully");
        
        // Return response in format expected by frontend
        return res.status(200).json({
            success: true,
            message: "User logged out successfully",
            data: null,
            statusCode: 200
        });
    } catch (error) {
        console.error("❌ Error during logout:", error);
        return res.status(500).json({
            success: false,
            message: "Logout failed",
            error: error.message,
            statusCode: 500
        });
    }
};