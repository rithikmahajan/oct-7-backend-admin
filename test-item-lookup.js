const mongoose = require('mongoose');
const Item = require('./src/models/Item.js');
require('dotenv').config({ path: './server.env' });

async function testItemLookup() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');
    
    const itemId = '68da56fc0561b958f6694e35';
    console.log('🔍 Searching for item with ID:', itemId);
    
    // Check if it's a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      console.log('❌ Invalid ObjectId format');
      return;
    }
    
    const item = await Item.findById(itemId);
    
    if (item) {
      console.log('✅ Item found:', {
        id: item._id,
        productName: item.productName,
        hasSizes: !!item.sizes,
        sizesCount: item.sizes ? item.sizes.length : 0,
        sizesArray: item.sizes || 'undefined',
        firstSize: item.sizes && item.sizes.length > 0 ? item.sizes[0] : 'no sizes'
      });
      
      // Check if sizes array is properly defined
      if (item.sizes) {
        console.log('📏 Sizes details:');
        item.sizes.forEach((size, index) => {
          console.log(`  Size ${index}:`, {
            size: size.size,
            sku: size.sku,
            stock: size.stock,
            quantity: size.quantity,
            regularPrice: size.regularPrice,
            salePrice: size.salePrice
          });
        });
      } else {
        console.log('❌ Item.sizes is undefined or null');
      }
    } else {
      console.log('❌ Item not found with ID:', itemId);
      
      // Let's search for any items to see if the database has data
      console.log('🔍 Searching for any items in the database...');
      const anyItems = await Item.find().limit(5);
      console.log(`Found ${anyItems.length} items in database`);
      if (anyItems.length > 0) {
        console.log('Sample item IDs:');
        anyItems.forEach(item => {
          console.log(`  - ${item._id} (${item.productName})`);
        });
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

testItemLookup();
