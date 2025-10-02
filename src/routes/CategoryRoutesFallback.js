// Quick fix: In-memory categories data for immediate deployment
const express = require('express');
const router = express.Router();

// Fallback categories data (based on your local database)
const fallbackCategories = [
  {
    _id: "68d920ab8417b843fc90c06d",
    name: "men",
    description: "",
    imageUrl: "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/categories/68d920ab8417b843fc90c06d/1759060139124_7C75EFFF-A963-4F75-94EF-C80FF8925F22.jpeg",
    displayOrder: 0,
    createdAt: new Date("2025-09-28T11:49:04.017Z"),
    updatedAt: new Date("2025-09-28T11:49:04.017Z")
  },
  {
    _id: "68d920c08417b843fc90c072", 
    name: "women",
    description: "",
    imageUrl: "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/categories/68d920c08417b843fc90c072/1759060160086_7C75EFFF-A963-4F75-94EF-C80FF8925F22.jpeg",
    displayOrder: 0,
    createdAt: new Date("2025-09-28T11:49:21.475Z"),
    updatedAt: new Date("2025-09-28T11:49:21.475Z")
  },
  {
    _id: "68d920d58417b843fc90c078",
    name: "kids", 
    description: "",
    imageUrl: "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/categories/68d920d58417b843fc90c078/1759060181252_7C75EFFF-A963-4F75-94EF-C80FF8925F22.jpeg",
    displayOrder: 0,
    createdAt: new Date("2025-09-28T11:49:44.036Z"),
    updatedAt: new Date("2025-09-28T11:49:44.036Z")
  }
];

// GET /api/categories/ - Public access with fallback
router.get('/', async (req, res) => {
  try {
    const Category = require('../models/Category');
    
    // Try to get from database first
    const categories = await Category.find();
    
    if (categories && categories.length > 0) {
      return res.status(200).json({
        success: true,
        message: "Categories fetched successfully",
        data: categories,
        statusCode: 200
      });
    }
    
    // Fallback to static data if database is empty or not connected
    res.status(200).json({
      success: true, 
      message: "Categories fetched successfully (fallback data)",
      data: fallbackCategories,
      statusCode: 200
    });
    
  } catch (error) {
    console.log('Database connection issue, using fallback data:', error.message);
    
    // Return fallback data if database fails
    res.status(200).json({
      success: true,
      message: "Categories fetched successfully (fallback data)", 
      data: fallbackCategories,
      statusCode: 200
    });
  }
});

module.exports = router;
