const mongoose = require('mongoose');
const Item = require('./src/models/Item');

async function cleanupIncompleteSizeCharts() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yoraa1');
    console.log('Connected to MongoDB');

    // Find items with incomplete size chart data (has uploadedAt but no url)
    const items = await Item.find({
      'sizeChartImage.uploadedAt': { $exists: true },
      'sizeChartImage.url': { $exists: false }
    });

    console.log(`Found ${items.length} items with incomplete size chart data`);

    if (items.length > 0) {
      // Remove incomplete sizeChartImage data
      const updateResult = await Item.updateMany(
        {
          'sizeChartImage.uploadedAt': { $exists: true },
          'sizeChartImage.url': { $exists: false }
        },
        {
          $unset: { sizeChartImage: 1 }
        }
      );

      console.log(`✅ Cleaned up ${updateResult.modifiedCount} items with incomplete size chart data`);
    }

    // List items that have complete size chart data
    const completeItems = await Item.find({
      'sizeChartImage.url': { $exists: true }
    }, '_id productName sizeChartImage.url sizeChartImage.uploadedAt');

    console.log(`\n📊 Items with complete size chart data: ${completeItems.length}`);
    completeItems.forEach(item => {
      console.log(`  - ${item.productName} (${item._id}): URL exists`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error cleaning up size charts:', error);
    process.exit(1);
  }
}

cleanupIncompleteSizeCharts();
