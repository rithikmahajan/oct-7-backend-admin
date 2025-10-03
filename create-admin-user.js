// Script to create an admin user with specific credentials
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import User model
const User = require('./src/models/User');

// Connect to MongoDB
const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/yoraa';
        await mongoose.connect(mongoUri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ Connected to MongoDB');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    }
};

async function createAdminUser() {
    await connectDB();
    
    try {
        const adminPhone = '7006114695';
        const adminPassword = 'R@2727thik';
        
        console.log('🔍 Checking if admin user already exists...');
        
        // Check if user with this phone number already exists
        let existingUser = await User.findOne({ phNo: adminPhone });
        
        // Also check if there's already an admin user with the email
        let existingAdminByEmail = await User.findOne({ email: 'admin@yoraa.com' });
        
        if (existingUser || existingAdminByEmail) {
            console.log('📝 User already exists, updating admin status and password...');
            
            // Hash the new password
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            
            // Determine which user to update (prioritize by phone number)
            const userToUpdate = existingUser || existingAdminByEmail;
            
            // Update existing user to be admin with new password
            const updatedUser = await User.findOneAndUpdate(
                { _id: userToUpdate._id },
                { 
                    phNo: adminPhone,
                    isAdmin: true,
                    isVerified: true,
                    isPhoneVerified: true,
                    password: hashedPassword,
                    name: 'Admin User',
                    email: 'admin@yoraa.com'
                },
                { new: true }
            );
            
            console.log('✅ Updated existing user to admin:', {
                id: updatedUser._id,
                phone: updatedUser.phNo,
                name: updatedUser.name,
                isAdmin: updatedUser.isAdmin,
                isVerified: updatedUser.isVerified
            });
            
        } else {
            console.log('📝 Creating new admin user...');
            
            // Hash the password
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            
            // Create new admin user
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
            
            console.log('✅ Created new admin user:', {
                id: newAdminUser._id,
                phone: newAdminUser.phNo,
                name: newAdminUser.name,
                isAdmin: newAdminUser.isAdmin,
                isVerified: newAdminUser.isVerified
            });
        }
        
        console.log('\n🎉 Admin user setup complete!');
        console.log('📱 Phone: ' + adminPhone);
        console.log('🔐 Password: ' + adminPassword);
        console.log('\nYou can now login to the admin panel with these credentials.');
        
    } catch (error) {
        console.error('❌ Error creating admin user:', error);
    } finally {
        mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
}

// Run the script
createAdminUser();
