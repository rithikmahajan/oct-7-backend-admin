const Item = require("../../models/Item");
const { ApiResponse } = require("../../utils/ApiResponse");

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
      sku: size.sku || `SKU-${Date.now()}-${index}`,
      barcode: size.barcode || size.barcodeNo || '',
      regularPrice: parseFloat(size.regularPrice) || parseFloat(size.price) || parseFloat(defaultPrice),
      salePrice: parseFloat(size.salePrice) || parseFloat(size.price) || parseFloat(defaultPrice),
      // Measurements in cm
      fitWaistCm: parseFloat(size.fitWaistCm) || 0,
      inseamLengthCm: parseFloat(size.inseamLengthCm) || 0,
      chestCm: parseFloat(size.chestCm) || 0,
      frontLengthCm: parseFloat(size.frontLengthCm) || 0,
      acrossShoulderCm: parseFloat(size.acrossShoulderCm) || 0,
      // Measurements in inches
      toFitWaistIn: parseFloat(size.toFitWaistIn) || 0,
      inseamLengthIn: parseFloat(size.inseamLengthIn) || 0,
      chestIn: parseFloat(size.chestIn) || 0,
      frontLengthIn: parseFloat(size.frontLengthIn) || 0,
      acrossShoulderIn: parseFloat(size.acrossShoulderIn) || 0,
      // Meta fields
      metaTitle: size.metaTitle || '',
      metaDescription: size.metaDescription || '',
      slugUrl: size.slugUrl || ''
    }));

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
      sizes: formattedSizes,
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

    res.status(200).json(
      ApiResponse(item, "Product retrieved successfully", true, 200)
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
    const updateData = { ...req.body, updatedAt: new Date() };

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

module.exports = {
  createBasicProduct,
  updateDraftConfiguration,
  updateProductStatus,
  getProductsByStatus,
  getAllItems,
  getItemById,
  updateItem,
  deleteItem
};