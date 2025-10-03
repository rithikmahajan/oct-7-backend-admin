// Temporary setup endpoint - REMOVE AFTER USE!
// Add this to your AuthRoutes.js on the remote server

const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { ApiResponse } = require('../utils/ApiResponse');

// Temporary endpoint to create admin user - REMOVE AFTER SETUP!
exports.createAdminSetup = async (req, res) => {
    try {
        // Security check - only allow if no admin exists yet
        const existingAdmin = await User.findOne({ isAdmin: true });
        if (existingAdmin) {
            return res.status(403).json(ApiResponse(null, "Admin already exists", false, 403));
        }

        const adminPhone = '7006114695';
        const adminPassword = 'R@2727thik';
        
        console.log('Creating admin user...');
        
        // Check if user with this phone number already exists
        let existingUser = await User.findOne({ phNo: adminPhone });
        
        if (existingUser) {
            // Update existing user to be admin
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            const updatedUser = await User.findOneAndUpdate(
                { phNo: adminPhone },
                { 
                    isAdmin: true,
                    isVerified: true,
                    isPhoneVerified: true,
                    password: hashedPassword,
                    name: 'Admin User',
                    email: 'admin@yoraa.com'
                },
                { new: true }
            );
            
            return res.status(200).json(ApiResponse({
                userId: updatedUser._id,
                phone: updatedUser.phNo,
                name: updatedUser.name,
                isAdmin: updatedUser.isAdmin
            }, "Admin user updated successfully", true, 200));
            
        } else {
            // Create new admin user
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            
            const newAdminUser = new User({
                name: 'Admin User',
                phNo: adminPhone,
                password: hashedPassword,
                email: 'admin@yoraa.com',
                isAdmin: true,
                isVerified: true,
                isPhoneVerified: true,
                isEmailVerified: true,
                authProvider: 'email'
            });
            
            await newAdminUser.save();
            
            return res.status(201).json(ApiResponse({
                userId: newAdminUser._id,
                phone: newAdminUser.phNo,
                name: newAdminUser.name,
                isAdmin: newAdminUser.isAdmin
            }, "Admin user created successfully", true, 201));
        }
        
    } catch (error) {
        console.error('Error creating admin user:', error);
        return res.status(500).json(ApiResponse(null, "Internal server error", false, 500));
    }
};

// Add this route to your AuthRoutes.js:
// .get("/setup-admin", createAdminSetup) // TEMPORARY - REMOVE AFTER USE!
