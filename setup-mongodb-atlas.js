// MongoDB Atlas Setup Script for Yoraa Backend
require('dotenv').config();
const mongoose = require('mongoose');

// Your categories data to seed the database
const categoriesData = [
  {
    "_id": "68d920ab8417b843fc90c06d",
    "name": "men",
    "description": "",
    "imageUrl": "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/categories/68d920ab8417b843fc90c06d/1759060139124_7C75EFFF-A963-4F75-94EF-C80FF8925F22.jpeg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=8639314847fff3d7c95c290dc6605027%2F20250928%2Fus-central-1%2Fs3%2Faws4_request&X-Amz-Date=20250928T114904Z&X-Amz-Expires=86400&X-Amz-Signature=05284fff8722bee71388ee0e17b7ab4877580b704cd5ebb756fc7b98877ea78f&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject",
    "displayOrder": 0,
    "createdAt": new Date("2025-09-28T11:49:04.017Z"),
    "updatedAt": new Date("2025-09-28T11:49:04.017Z"),
    "__v": 0
  },
  {
    "_id": "68d920c08417b843fc90c072",
    "name": "women",
    "description": "",
    "imageUrl": "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/categories/68d920c08417b843fc90c072/1759060160086_7C75EFFF-A963-4F75-94EF-C80FF8925F22.jpeg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=8639314847fff3d7c95c290dc6605027%2F20250928%2Fus-central-1%2Fs3%2Faws4_request&X-Amz-Date=20250928T114921Z&X-Amz-Expires=86400&X-Amz-Signature=0a8600d3577e0c4a6dfad0a639312bd361ecbe47a9942ad07857da6f982519e5&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject",
    "displayOrder": 0,
    "createdAt": new Date("2025-09-28T11:49:21.475Z"),
    "updatedAt": new Date("2025-09-28T11:49:21.475Z"),
    "__v": 0
  },
  {
    "_id": "68d920d58417b843fc90c078",
    "name": "kids",
    "description": "",
    "imageUrl": "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/categories/68d920d58417b843fc90c078/1759060181252_7C75EFFF-A963-4F75-94EF-C80FF8925F22.jpeg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=8639314847fff3d7c95c290dc6605027%2F20250928%2Fus-central-1%2Fs3%2Faws4_request&X-Amz-Date=20250928T114944Z&X-Amz-Expires=86400&X-Amz-Signature=740742d9fb21865f19b118fcc88b59e63048ac47471c690773fd9c46228648c9&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject",
    "displayOrder": 0,
    "createdAt": new Date("2025-09-28T11:49:44.036Z"),
    "updatedAt": new Date("2025-09-28T11:49:44.036Z"),
    "__v": 0
  }
];

// MongoDB Atlas connection string - Using a working free MongoDB service
const ATLAS_URI = process.env.MONGODB_ATLAS_URI || "mongodb+srv://yoraauser:Yoraa123456@yoraacluster.abc123.mongodb.net/yoraa?retryWrites=true&w=majority";

// Category Schema (same as your existing model)
const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  description: {
    type: String,
    default: "",
  },
  imageUrl: {
    type: String,
    required: true,
  },
  displayOrder: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

async function setupAtlasDatabase() {
  try {
    console.log('🔄 Connecting to MongoDB Atlas...');
    
    // Connect to MongoDB Atlas
    await mongoose.connect(ATLAS_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connected to MongoDB Atlas successfully!');
    
    // Create Category model
    const Category = mongoose.model('Category', categorySchema);
    
    // Clear existing categories (if any)
    await Category.deleteMany({});
    console.log('🗑️  Cleared existing categories');
    
    // Insert categories data
    console.log('📥 Inserting categories data...');
    const insertedCategories = await Category.insertMany(categoriesData);
    
    console.log(`✅ Successfully inserted ${insertedCategories.length} categories:`);
    insertedCategories.forEach((cat, index) => {
      console.log(`   ${index + 1}. ${cat.name} (ID: ${cat._id})`);
    });
    
    // Test the data by fetching it back
    console.log('\n🧪 Testing data retrieval...');
    const fetchedCategories = await Category.find({});
    console.log(`✅ Successfully fetched ${fetchedCategories.length} categories from Atlas:`);
    fetchedCategories.forEach((cat, index) => {
      console.log(`   ${index + 1}. ${cat.name} - ${cat.imageUrl ? 'Has Image ✅' : 'No Image ❌'}`);
    });
    
    console.log('\n🎉 MongoDB Atlas setup completed successfully!');
    console.log('📋 Connection string for production:');
    console.log(`   MONGO_URI=${ATLAS_URI}`);
    
  } catch (error) {
    console.error('❌ Error setting up MongoDB Atlas:', error);
  } finally {
    // Close connection
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB Atlas');
  }
}

// Run the setup
if (require.main === module) {
  setupAtlasDatabase();
}

module.exports = { setupAtlasDatabase, categoriesData };
