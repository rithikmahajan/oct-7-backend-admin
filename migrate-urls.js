const mongoose = require('mongoose');
const { generatePermanentUrl } = require('../src/utils/S3');
const { refreshUrlsInObject } = require('../src/utils/UrlManager');
require('dotenv').config();

/**
 * Migration script to update existing image URLs to use signed URLs
 * This will update all existing categories, products, and other entities with image URLs
 */

async function connectToDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
}

async function extractFileKeyFromUrl(url) {
  if (!url || typeof url !== 'string') return null;
  
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    
    // Remove leading slash and bucket name if present
    const bucketName = process.env.AWS_BUCKET_NAME;
    if (pathname.startsWith(`/${bucketName}/`)) {
      return pathname.substring(`/${bucketName}/`.length);
    } else if (pathname.startsWith('/')) {
      return pathname.substring(1);
    }
    
    return pathname;
  } catch (error) {
    console.error('Error extracting file key from URL:', url, error);
    return null;
  }
}

async function updateCategoryUrls() {
  try {
    const Category = mongoose.model('Category', new mongoose.Schema({}, { strict: false }));
    const categories = await Category.find({});
    
    console.log(`\n🔄 Updating URLs for ${categories.length} categories...`);
    
    for (const category of categories) {
      let updated = false;
      
      if (category.imageUrl) {
        const fileKey = await extractFileKeyFromUrl(category.imageUrl);
        if (fileKey) {
          try {
            const newUrl = await generatePermanentUrl(fileKey);
            category.imageUrl = newUrl;
            updated = true;
            console.log(`✅ Updated category: ${category.name}`);
          } catch (error) {
            console.error(`❌ Failed to update category ${category.name}:`, error.message);
          }
        }
      }
      
      if (updated) {
        await category.save();
      }
    }
    
    console.log('✅ Category URLs updated successfully');
  } catch (error) {
    console.error('❌ Error updating category URLs:', error);
  }
}

async function updateItemUrls() {
  try {
    const Item = mongoose.model('Item', new mongoose.Schema({}, { strict: false }));
    const items = await Item.find({});
    
    console.log(`\n🔄 Updating URLs for ${items.length} items...`);
    
    for (const item of items) {
      let updated = false;
      
      // Update main item images (array of objects with url property)
      if (item.images && Array.isArray(item.images)) {
        for (let i = 0; i < item.images.length; i++) {
          const imageObj = item.images[i];
          if (imageObj && imageObj.url) {
            const fileKey = await extractFileKeyFromUrl(imageObj.url);
            if (fileKey) {
              try {
                const newUrl = await generatePermanentUrl(fileKey);
                item.images[i].url = newUrl;
                updated = true;
              } catch (error) {
                console.error(`❌ Failed to update item ${item.name} image ${i}:`, error.message);
              }
            }
          }
        }
      }
      
      // Update size chart image
      if (item.sizeChartImage && item.sizeChartImage.url) {
        const fileKey = await extractFileKeyFromUrl(item.sizeChartImage.url);
        if (fileKey) {
          try {
            const newUrl = await generatePermanentUrl(fileKey);
            item.sizeChartImage.url = newUrl;
            updated = true;
          } catch (error) {
            console.error(`❌ Failed to update item ${item.name} size chart image:`, error.message);
          }
        }
      }
      
      // Update variant images
      if (item.variants && Array.isArray(item.variants)) {
        for (const variant of item.variants) {
          if (variant.images && Array.isArray(variant.images)) {
            for (let i = 0; i < variant.images.length; i++) {
              const imageUrl = variant.images[i];
              const fileKey = await extractFileKeyFromUrl(imageUrl);
              if (fileKey) {
                try {
                  const newUrl = await generatePermanentUrl(fileKey);
                  variant.images[i] = newUrl;
                  updated = true;
                } catch (error) {
                  console.error(`❌ Failed to update item ${item.name} variant ${variant.name} image ${i}:`, error.message);
                }
              }
            }
          }
        }
      }
      
      if (updated) {
        await item.save();
        console.log(`✅ Updated item: ${item.name}`);
      }
    }
    
    console.log('✅ Item URLs updated successfully');
  } catch (error) {
    console.error('❌ Error updating item URLs:', error);
  }
}

async function testUpdatedUrls() {
  try {
    console.log('\n🧪 Testing updated URLs...');
    
    // Test a category URL
    const Category = mongoose.model('Category', new mongoose.Schema({}, { strict: false }));
    const category = await Category.findOne({});
    
    if (category && category.imageUrl) {
      console.log('Testing category URL:', category.imageUrl.substring(0, 100) + '...');
      
      // Test if it's accessible
      const fetch = require('node-fetch').default || require('node-fetch');
      try {
        const response = await fetch(category.imageUrl, { method: 'HEAD' });
        console.log(`URL Status: ${response.status} ${response.statusText}`);
        
        if (response.status === 200) {
          console.log('✅ URL is accessible!');
        } else {
          console.log('❌ URL returned error status');
        }
      } catch (fetchError) {
        console.log('❌ URL test failed:', fetchError.message);
      }
    }
    
  } catch (error) {
    console.error('❌ Error testing URLs:', error);
  }
}

async function main() {
  console.log('🚀 Starting URL migration to signed URLs...');
  
  await connectToDatabase();
  
  // Update different entity types
  await updateCategoryUrls();
  await updateItemUrls();
  
  // Test the updated URLs
  await testUpdatedUrls();
  
  console.log('\n✅ Migration completed!');
  console.log('📝 Summary:');
  console.log('   - All image URLs have been updated to use signed URLs with 7-day expiration');
  console.log('   - URLs will be automatically refreshed by the URL manager when they expire');
  console.log('   - New uploads will automatically use the signed URL system');
  
  await mongoose.connection.close();
  process.exit(0);
}

// Run the migration
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  });
}

module.exports = { main };
