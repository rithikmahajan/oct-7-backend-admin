// Script to make a user admin in the database
const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/yoraa', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const userSchema = new mongoose.Schema({}, { collection: 'users', strict: false });
const User = mongoose.model('User', userSchema);

async function makeUserAdmin() {
    try {
        const userId = '68dae3fd47054fe75c651493';
        
        console.log('Making user admin...');
        
        // First, let's see the current user
        const currentUser = await User.findById(userId);
        console.log('Current user:', JSON.stringify(currentUser, null, 2));
        
        // Update user to be admin
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { isAdmin: true },
            { new: true }
        );
        
        console.log('Updated user:', JSON.stringify(updatedUser, null, 2));
        console.log('✅ User is now admin!');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        mongoose.connection.close();
    }
}

makeUserAdmin();
