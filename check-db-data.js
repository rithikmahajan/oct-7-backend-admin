// Test script to check database connectivity and get valid test data
const mongoose = require('mongoose');
require('dotenv').config();

async function checkDatabase() {
    try {
        console.log('🔍 Connecting to database...');
        
        // Connect to MongoDB using the same connection string as your app
        const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/yoraa';
        await mongoose.connect(mongoUri);
        
        console.log('✅ Database connected successfully!\n');

        // Get some sample items to use for testing
        const Item = require('./src/models/Item');
        const User = require('./src/models/User');
        
        console.log('📦 Finding sample items with sizes...');
        const sampleItems = await Item.find({ 'sizes.0': { $exists: true } }).limit(3);
        
        if (sampleItems.length > 0) {
            console.log(`Found ${sampleItems.length} items with sizes:\n`);
            
            sampleItems.forEach((item, index) => {
                console.log(`Item ${index + 1}:`);
                console.log(`  ID: ${item._id}`);
                console.log(`  Name: ${item.name || 'No name'}`);
                console.log(`  Available sizes: ${item.sizes.map(s => `${s.size} (SKU: ${s.sku})`).join(', ')}`);
                console.log('');
            });
            
            // Show the first item's complete size details for testing
            if (sampleItems[0] && sampleItems[0].sizes.length > 0) {
                const firstItem = sampleItems[0];
                const firstSize = firstItem.sizes[0];
                
                console.log('🧪 Use these values for testing:');
                console.log(`itemId: "${firstItem._id}"`);
                console.log(`size: "${firstSize.size}"`);
                console.log(`sku: "${firstSize.sku}"`);
                console.log('');
            }
        } else {
            console.log('❌ No items found with sizes');
        }

        // Check for sample users
        console.log('👥 Checking users...');
        const userCount = await User.countDocuments();
        console.log(`Found ${userCount} users in database`);
        
        if (userCount > 0) {
            const sampleUser = await User.findOne();
            console.log(`Sample user ID: ${sampleUser._id}`);
        }

    } catch (error) {
        console.error('❌ Database check failed:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Database disconnected');
    }
}

checkDatabase();
