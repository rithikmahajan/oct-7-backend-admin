const mongoose = require('mongoose');
const Item = require('./src/models/Item');

async function fixZeroMeasurements() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yoraa1');
    console.log('Connected to MongoDB');

    // Get all items
    const items = await Item.find({});
    console.log(`Found ${items.length} items to check`);

    let updatedCount = 0;

    for (const item of items) {
      let needsUpdate = false;
      const updatedSizes = item.sizes.map(size => {
        const updatedSize = { ...size.toObject() };
        
        // Remove fields that are exactly 0
        const measurementFields = [
          'fitWaistCm', 'inseamLengthCm', 'chestCm', 'frontLengthCm', 'acrossShoulderCm',
          'toFitWaistIn', 'inseamLengthIn', 'chestIn', 'frontLengthIn', 'acrossShoulderIn'
        ];
        
        measurementFields.forEach(field => {
          if (updatedSize[field] === 0) {
            delete updatedSize[field];
            needsUpdate = true;
          }
        });
        
        return updatedSize;
      });

      if (needsUpdate) {
        await Item.findByIdAndUpdate(item._id, { sizes: updatedSizes });
        updatedCount++;
        console.log(`✅ Updated item ${item.productName} (${item._id})`);
      }
    }

    console.log(`✅ Fixed zero measurements for ${updatedCount} products`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing measurements:', error);
    process.exit(1);
  }
}

fixZeroMeasurements();
