const Item = require("../../models/Item");
const { ApiResponse } = require("../../utils/ApiResponse");
const { transformItemWithFreshUrls } = require("../../utils/ImageUrlHelper");
const { generateSKU, ensureValidSKUs, validateProductForLive } = require("../../utils/skuUtils");

// Create basic product (Phase 1 of the new flow)
const createBasicProduct = async (req, res) => {
  try {
    console.log("=== CREATE BASIC PRODUCT REQUEST ===");
    console.log("Request body:", JSON.stringify(req.body, null, 2));

    const {
      name,
      productName, // Frontend sends productName
      title,
      description,
      manufacturingDetails,
      shippingAndReturns,
      returnable = true,
      categoryId,
      subCategoryId,
      sizes = [],
      colors = [],
      price,
      compareAtPrice,
      costPrice,
      sku,
      barcode,
      brand = 'Yoraa',
      tags = [],
      status = 'draft'
    } = req.body;

    // Use productName if name is not provided (frontend compatibility)
    const productNameToUse = name || productName;
    console.log("Using product name:", productNameToUse);

    // Validate required fields
    if (!productNameToUse || !productNameToUse.trim()) {
      console.log("ERROR: Product name is missing");
      return res.status(400).json(
        ApiResponse(null, "Product name is required", false, 400)
      );
    }

    if (!description || !description.trim()) {
      console.log("ERROR: Product description is missing");
      return res.status(400).json(
        ApiResponse(null, "Product description is required", false, 400)
      );
    }

    // Generate unique itemId
    const itemId = `ITEM-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log("Generated itemId:", itemId);

    // Calculate default price from sizes if not provided
    let defaultPrice = price;
    if ((!defaultPrice || defaultPrice <= 0) && sizes.length > 0) {
      const firstSizePrice = sizes[0]?.regularPrice || sizes[0]?.salePrice || sizes[0]?.price;
      defaultPrice = firstSizePrice && firstSizePrice > 0 ? firstSizePrice : 1;
    }
    
    if (!defaultPrice || defaultPrice <= 0) {
      defaultPrice = 1;
    }

    console.log("Using default price:", defaultPrice);
    console.log("Sizes received:", JSON.stringify(sizes, null, 2));

    // Prepare sizes data with proper mapping
    const formattedSizes = sizes.map((size, index) => ({
      size: size.size || size.sizeName || 'One Size',
      quantity: parseInt(size.quantity) || parseInt(size.stock) || 0,
      stock: parseInt(size.stock) || parseInt(size.quantity) || 0,
      hsnCode: size.hsnCode || size.hsn || '',
      sku: size.sku, // Will be validated by ensureValidSKUs
      barcode: size.barcode || size.barcodeNo || '',
      regularPrice: parseFloat(size.regularPrice) || parseFloat(size.price) || parseFloat(defaultPrice),
      salePrice: parseFloat(size.salePrice) || parseFloat(size.price) || parseFloat(defaultPrice),
      // Measurements in cm - only set if provided and valid
      fitWaistCm: size.fitWaistCm && parseFloat(size.fitWaistCm) ? parseFloat(size.fitWaistCm) : undefined,
      inseamLengthCm: size.inseamLengthCm && parseFloat(size.inseamLengthCm) ? parseFloat(size.inseamLengthCm) : undefined,
      chestCm: size.chestCm && parseFloat(size.chestCm) ? parseFloat(size.chestCm) : undefined,
      frontLengthCm: size.frontLengthCm && parseFloat(size.frontLengthCm) ? parseFloat(size.frontLengthCm) : undefined,
      acrossShoulderCm: size.acrossShoulderCm && parseFloat(size.acrossShoulderCm) ? parseFloat(size.acrossShoulderCm) : undefined,
      // Measurements in inches - only set if provided and valid
      toFitWaistIn: size.toFitWaistIn && parseFloat(size.toFitWaistIn) ? parseFloat(size.toFitWaistIn) : undefined,
      inseamLengthIn: size.inseamLengthIn && parseFloat(size.inseamLengthIn) ? parseFloat(size.inseamLengthIn) : undefined,
      chestIn: size.chestIn && parseFloat(size.chestIn) ? parseFloat(size.chestIn) : undefined,
      frontLengthIn: size.frontLengthIn && parseFloat(size.frontLengthIn) ? parseFloat(size.frontLengthIn) : undefined,
      acrossShoulderIn: size.acrossShoulderIn && parseFloat(size.acrossShouldarIn) ? parseFloat(size.acrossShoulderIn) : undefined,
      // Meta fields
      metaTitle: size.metaTitle || '',
      metaDescription: size.metaDescription || '',
      slugUrl: size.slugUrl || ''
    }));

    // Ensure all sizes have valid SKUs using utility function
    const sizesWithValidSKUs = ensureValidSKUs(formattedSizes, productNameToUse);

    console.log("Formatted sizes:", JSON.stringify(formattedSizes, null, 2));

    // Create the basic product with error handling
    const itemData = {
      itemId,
      productId: itemId, // for backward compatibility
      productName: productNameToUse.trim(),
      title: title || productNameToUse.trim(),
      description: description.trim(),
      manufacturingDetails: manufacturingDetails || '',
      shippingAndReturns: shippingAndReturns || '',
      returnable,
      categoryId: categoryId || null,
      subCategoryId: subCategoryId || null,
      sizes: sizesWithValidSKUs,
      colors: Array.isArray(colors) ? colors.map(color => ({
        name: color.name || color,
        hexCode: color.hexCode || '#000000',
        isAvailable: color.isAvailable !== false
      })) : [],
      price: parseFloat(defaultPrice),
      compareAtPrice: compareAtPrice ? parseFloat(compareAtPrice) : null,
      costPrice: costPrice ? parseFloat(costPrice) : null,
      sku: sku || `SKU-${Date.now()}`,
      barcode: barcode || `BAR-${Date.now()}`,
      brand,
      tags: Array.isArray(tags) ? tags : [],
      status,
      images: [],
      videos: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    console.log("Creating item with data keys:", Object.keys(itemData));

    const newItem = new Item(itemData);
    const savedItem = await newItem.save();

    console.log("Item saved successfully with ID:", savedItem._id);

    res.status(201).json(
      ApiResponse(
        savedItem,
        "Basic product created successfully",
        true,
        201
      )
    );
  } catch (error) {
    console.error("ERROR in createBasicProduct:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json(
      ApiResponse(null, "Failed to create basic product", false, 500, error.message)
    );
  }
};

// Update draft configuration (Phase 2 of the new flow)
const updateDraftConfiguration = async (req, res) => {
  try {
    const { itemId } = req.params;
    const {
      images = [],
      videos = [],
      filters = [],
      categoryId,
      subCategoryId,
      additionalDetails = {}
    } = req.body;

    const updatedItem = await Item.findOneAndUpdate(
      { $or: [{ itemId }, { _id: itemId }] },
      {
        $set: {
          images,
          videos,
          filters,
          categoryId,
          subCategoryId,
          ...additionalDetails,
          updatedAt: new Date()
        }
      },
      { new: true, runValidators: true }
    );

    if (!updatedItem) {
      return res.status(404).json(
        ApiResponse(null, "Product not found", false, 404)
      );
    }

    res.status(200).json(
      ApiResponse(
        updatedItem,
        "Draft configuration updated successfully",
        true,
        200
      )
    );
  } catch (error) {
    console.error("Error updating draft configuration:", error);
    res.status(500).json(
      ApiResponse(null, "Failed to update draft configuration", false, 500, error.message)
    );
  }
};

// Get all items with pagination and filtering
const getAllItems = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      category,
      subCategory,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.categoryId = category;
    if (subCategory) filter.subCategoryId = subCategory;
    if (search) {
      filter.$or = [
        { productName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Get items with pagination
    const items = await Item.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('categoryId')
      .populate('subCategoryId');

    // Transform items with fresh image URLs
    const itemsWithFreshUrls = await Promise.all(
      items.map(item => transformItemWithFreshUrls(item))
    );

    // Get total count for pagination
    const total = await Item.countDocuments(filter);

    res.status(200).json(
      ApiResponse(
        {
          items: itemsWithFreshUrls,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit)),
            totalItems: total,
            hasNextPage: skip + parseInt(limit) < total,
            hasPrevPage: parseInt(page) > 1
          }
        },
        "Items retrieved successfully",
        true,
        200
      )
    );
  } catch (error) {
    console.error("Error getting all items:", error);
    res.status(500).json(
      ApiResponse(null, "Failed to retrieve items", false, 500, error.message)
    );
  }
};

// Get single item by ID
const getItemById = async (req, res) => {
  try {
    const { itemId } = req.params;

    const item = await Item.findOne({ $or: [{ itemId }, { _id: itemId }] })
      .populate('categoryId')
      .populate('subCategoryId');

    if (!item) {
      return res.status(404).json(
        ApiResponse(null, "Product not found", false, 404)
      );
    }

    // Transform item with fresh image URLs
    const itemWithFreshUrls = await transformItemWithFreshUrls(item);

    res.status(200).json(
      ApiResponse(itemWithFreshUrls, "Product retrieved successfully", true, 200)
    );
  } catch (error) {
    console.error("Error getting item by ID:", error);
    res.status(500).json(
      ApiResponse(null, "Failed to retrieve product", false, 500, error.message)
    );
  }
};

// Update item
const updateItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    let updateData = { ...req.body, updatedAt: new Date() };

    console.log("Updating item with data:", JSON.stringify(updateData, null, 2));

    // If updating sizes, ensure all sizes have valid SKUs using utility
    if (updateData.sizes && Array.isArray(updateData.sizes)) {
      const productName = updateData.productName || 'Product';
      updateData.sizes = ensureValidSKUs(updateData.sizes, productName);
    }

    const updatedItem = await Item.findOneAndUpdate(
      { $or: [{ itemId }, { _id: itemId }] },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedItem) {
      return res.status(404).json(
        ApiResponse(null, "Product not found", false, 404)
      );
    }

    res.status(200).json(
      ApiResponse(updatedItem, "Product updated successfully", true, 200)
    );
  } catch (error) {
    console.error("Error updating item:", error);
    res.status(500).json(
      ApiResponse(null, "Failed to update product", false, 500, error.message)
    );
  }
};

// Delete item
const deleteItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const deletedItem = await Item.findOneAndDelete({
      $or: [{ itemId }, { _id: itemId }]
    });

    if (!deletedItem) {
      return res.status(404).json(
        ApiResponse(null, "Product not found", false, 404)
      );
    }

    res.status(200).json(
      ApiResponse(deletedItem, "Product deleted successfully", true, 200)
    );
  } catch (error) {
    console.error("Error deleting item:", error);
    res.status(500).json(
      ApiResponse(null, "Failed to delete product", false, 500, error.message)
    );
  }
};

// Update product status (draft → schedule → live)
const updateProductStatus = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { status } = req.body;

    console.log('🔧 Backend updateProductStatus called with:', { 
      itemId, 
      status, 
      params: req.params, 
      body: req.body 
    });

    if (!itemId || itemId === 'undefined') {
      console.error('❌ Backend updateProductStatus: itemId is missing or undefined!');
      return res.status(400).json(
        ApiResponse(null, "Item ID is missing or invalid", false, 400)
      );
    }

    // Validate status
    const validStatuses = ['draft', 'live', 'scheduled', 'inactive'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json(
        ApiResponse(null, "Invalid status. Must be one of: draft, live, scheduled, inactive", false, 400)
      );
    }

    // If trying to make item live, validate using utility function
    if (status === 'live') {
      const item = await Item.findOne({ $or: [{ itemId }, { _id: itemId }] });
      if (!item) {
        return res.status(404).json(
          ApiResponse(null, "Item not found", false, 404)
        );
      }

      // Validate product for live status using utility
      const validation = validateProductForLive(item);
      if (!validation.isValid) {
        return res.status(400).json(
          ApiResponse(null, `Cannot make item live: ${validation.errors.join(', ')}`, false, 400)
        );
      }
    }

    const updatedItem = await Item.findOneAndUpdate(
      { $or: [{ itemId }, { _id: itemId }] },
      { 
        $set: { 
          status, 
          updatedAt: new Date(),
          ...(status === 'live' ? { publishedAt: new Date() } : {})
        } 
      },
      { new: true, runValidators: true }
    );

    console.log('🔍 Backend findOneAndUpdate result:', {
      found: !!updatedItem,
      itemId,
      searchQuery: { $or: [{ itemId }, { _id: itemId }] },
      updatedItem: updatedItem ? {
        _id: updatedItem._id,
        itemId: updatedItem.itemId,
        productName: updatedItem.productName,
        status: updatedItem.status
      } : null
    });

    if (!updatedItem) {
      return res.status(404).json(
        ApiResponse(null, "Product not found", false, 404)
      );
    }

    res.status(200).json(
      ApiResponse(updatedItem, `Product status updated to ${status}`, true, 200)
    );
  } catch (error) {
    console.error("Error updating product status:", error);
    res.status(500).json(
      ApiResponse(null, "Failed to update product status", false, 500, error.message)
    );
  }
};

// Get products by status
const getProductsByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const {
      page = 1,
      limit = 10,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { status };
    if (search) {
      filter.$or = [
        { productName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Get items with pagination
    const items = await Item.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('categoryId')
      .populate('subCategoryId');

    // Get total count for pagination
    const total = await Item.countDocuments(filter);

    res.status(200).json(
      ApiResponse(
        {
          items,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit)),
            totalItems: total,
            hasNextPage: skip + parseInt(limit) < total,
            hasPrevPage: parseInt(page) > 1
          }
        },
        `Items with status '${status}' retrieved successfully`,
        true,
        200
      )
    );
  } catch (error) {
    console.error("Error getting products by status:", error);
    res.status(500).json(
      ApiResponse(null, "Failed to retrieve products", false, 500, error.message)
    );
  }
};

// Get all items by subcategory
const getItemsBySubCategory = async (req, res) => {
  try {
    const { subCategoryId } = req.params;

    console.log("Fetching items for subcategory:", subCategoryId);

    // Validate subCategoryId
    if (!subCategoryId) {
      return res.status(400).json(
        ApiResponse(null, "SubCategory ID is required", false, 400)
      );
    }

    // Query for items in the subcategory with optional filtering
    const { status, limit = 50, page = 1, sort = 'createdAt' } = req.query;
    
    const filter = {
      subCategoryId: subCategoryId
    };

    // Apply status filter if provided
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;
    const sortOrder = sort === 'newest' ? { createdAt: -1 } : { createdAt: 1 };

    const items = await Item.find(filter)
      .sort(sortOrder)
      .limit(parseInt(limit))
      .skip(skip)
      .populate('categoryId', 'name description')
      .populate('subCategoryId', 'name description');

    const totalItems = await Item.countDocuments(filter);

    return res.status(200).json(
      ApiResponse(
        {
          items,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalItems / limit),
            totalItems,
            itemsPerPage: parseInt(limit)
          }
        },
        "Items fetched successfully",
        true,
        200
      )
    );
  } catch (error) {
    console.error("Error fetching items by subcategory:", error);
    return res.status(500).json(
      ApiResponse(null, "Internal server error", false, 500)
    );
  }
};

// Get latest items by subcategory
const getLatestItemsBySubCategory = async (req, res) => {
  try {
    const { subCategoryId } = req.params;
    const { 
      page = 1, 
      limit = 10,
      status = 'live' // Default to live items only
    } = req.query;

    // Validate subCategoryId
    if (!subCategoryId) {
      return res.status(400).json(
        ApiResponse(null, "SubCategory ID is required", false, 400)
      );
    }

    // Build filter object
    const filter = { 
      subCategoryId: subCategoryId,
      status: status // Filter by status (default: live)
    };

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get latest items sorted by createdAt in descending order
    const items = await Item.find(filter)
      .sort({ createdAt: -1 }) // Latest first
      .skip(skip)
      .limit(parseInt(limit))
      .populate('categoryId', 'name description')
      .populate('subCategoryId', 'name description');

    // Get total count for pagination
    const total = await Item.countDocuments(filter);

    res.status(200).json(
      ApiResponse(
        {
          items,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit)),
            totalItems: total,
            hasNextPage: skip + parseInt(limit) < total,
            hasPrevPage: parseInt(page) > 1
          },
          subCategoryId,
          status
        },
        `Latest items retrieved successfully for subcategory`,
        true,
        200
      )
    );
  } catch (error) {
    console.error("Error getting latest items by subcategory:", error);
    res.status(500).json(
      ApiResponse(null, "Failed to retrieve latest items", false, 500, error.message)
    );
  }
};

// Update category and subcategory assignment for an item
const updateItemCategoryAssignment = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { categoryId, subCategoryId } = req.body;

    // Validate itemId
    if (!itemId) {
      return res.status(400).json(
        ApiResponse(null, "Item ID is required", false, 400)
      );
    }

    // Validate that at least one field is provided
    if (!categoryId && !subCategoryId) {
      return res.status(400).json(
        ApiResponse(null, "At least one of categoryId or subCategoryId is required", false, 400)
      );
    }

    // Build update object
    const updateData = { updatedAt: new Date() };
    if (categoryId) updateData.categoryId = categoryId;
    if (subCategoryId) updateData.subCategoryId = subCategoryId;

    // Validate category exists if provided
    if (categoryId) {
      const Category = require('../../models/Category');
      const categoryExists = await Category.findById(categoryId);
      if (!categoryExists) {
        return res.status(404).json(
          ApiResponse(null, "Category not found", false, 404)
        );
      }
    }

    // Validate subcategory exists if provided
    if (subCategoryId) {
      const SubCategory = require('../../models/SubCategory');
      const subCategoryExists = await SubCategory.findById(subCategoryId);
      if (!subCategoryExists) {
        return res.status(404).json(
          ApiResponse(null, "Subcategory not found", false, 404)
        );
      }
    }

    // Update the item
    const updatedItem = await Item.findOneAndUpdate(
      { $or: [{ itemId }, { _id: itemId }] },
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .populate('categoryId', 'name description')
      .populate('subCategoryId', 'name description');

    if (!updatedItem) {
      return res.status(404).json(
        ApiResponse(null, "Item not found", false, 404)
      );
    }

    res.status(200).json(
      ApiResponse(
        updatedItem,
        "Item category assignment updated successfully",
        true,
        200
      )
    );
  } catch (error) {
    console.error("Error updating item category assignment:", error);
    res.status(500).json(
      ApiResponse(null, "Failed to update item category assignment", false, 500, error.message)
    );
  }
};

// Search products for frontend - matches expected API format
const searchProducts = async (req, res) => {
  try {
    const { query } = req.query;
    
    // Validate search query
    if (!query || query.trim().length === 0) {
      return res.status(400).json(
        ApiResponse([], "Search query is required", false, 400)
      );
    }

    console.log('🔍 Search request received:', { query });

    // Build comprehensive search filter
    const searchFilter = {
      status: 'live', // Only return live products for frontend search
      $or: [
        { productName: { $regex: query.trim(), $options: 'i' } },
        { description: { $regex: query.trim(), $options: 'i' } },
        { brand: { $regex: query.trim(), $options: 'i' } },
        { tags: { $in: [new RegExp(query.trim(), 'i')] } },
        // Search within sizes for size names, SKUs, etc.
        { 'sizes.size': { $regex: query.trim(), $options: 'i' } },
        { 'sizes.sku': { $regex: query.trim(), $options: 'i' } },
        // Search within filter values (colors, materials, etc.)
        { 'sizes.filters.value': { $regex: query.trim(), $options: 'i' } }
      ]
    };

    // Get search results with population
    const items = await Item.find(searchFilter)
      .populate('categoryId')
      .populate('subCategoryId')
      .limit(50) // Reasonable limit for search results
      .sort({ createdAt: -1 }); // Latest first

    console.log('🔍 Search found items:', items.length);

    // Transform items with fresh URLs and match frontend expectations
    const itemsWithFreshUrls = await Promise.all(
      items.map(item => transformItemWithFreshUrls(item))
    );
    
    const transformedProducts = itemsWithFreshUrls.map(item => {
      // Get the first available size for pricing
      const firstSize = item.sizes && item.sizes.length > 0 ? item.sizes[0] : null;
      const price = firstSize?.regularPrice || firstSize?.salePrice || item.price || 0;
      const salePrice = firstSize?.salePrice;
      const originalPrice = firstSize?.regularPrice;
      
      // Calculate discount if both prices exist
      let discount = null;
      if (originalPrice && salePrice && originalPrice > salePrice) {
        discount = Math.round(((originalPrice - salePrice) / originalPrice) * 100) + '%';
      }

      // Get category name
      const categoryName = item.categoryId?.name || item.categoryId?.categoryName || '';
      
      // Extract image URL from various possible formats
      const extractImageUrl = (imageItem) => {
        if (typeof imageItem === 'string') return imageItem;
        if (imageItem && typeof imageItem === 'object') {
          return imageItem.url || imageItem.src || imageItem.imageUrl || '';
        }
        return '';
      };

      // Get primary image URL
      let primaryImage = '';
      if (item.imageUrls && item.imageUrls.length > 0) {
        primaryImage = extractImageUrl(item.imageUrls[0]);
      } else if (item.images && item.images.length > 0) {
        primaryImage = extractImageUrl(item.images[0]);
      }

      // Process all images to ensure they're strings
      const processedImages = [];
      if (item.imageUrls) {
        processedImages.push(...item.imageUrls.map(extractImageUrl));
      } else if (item.images) {
        processedImages.push(...item.images.map(extractImageUrl));
      }
      
      return {
        id: item._id.toString(),
        name: item.productName || item.name || '',
        subtitle: item.description || '',
        price: price ? `US$${price}` : 'US$0',
        originalPrice: originalPrice && originalPrice !== price ? `US$${originalPrice}` : undefined,
        discount: discount || undefined,
        brand: item.brand || 'Yoraa',
        category: categoryName,
        image: primaryImage,
        images: processedImages.filter(url => url && url.trim().length > 0),
        inStock: item.sizes ? item.sizes.some(size => size.stock > 0) : true,
        // Additional fields that might be useful
        rating: item.averageRating || undefined,
        reviewCount: item.totalReviews || undefined
      };
    });

    console.log('🔍 Transformed products:', transformedProducts.length);

    // Return in the format expected by frontend
    res.status(200).json({
      data: transformedProducts
    });

  } catch (error) {
    console.error('❌ Search API error:', error);
    res.status(500).json(
      ApiResponse([], "Search failed", false, 500, error.message)
    );
  }
};

module.exports = {
  createBasicProduct,
  updateDraftConfiguration,
  updateProductStatus,
  getProductsByStatus,
  getAllItems,
  getItemById,
  updateItem,
  deleteItem,
  getItemsBySubCategory,
  getLatestItemsBySubCategory,
  updateItemCategoryAssignment,
  searchProducts
};