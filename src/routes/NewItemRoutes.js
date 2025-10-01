const express = require("express");
const router = express.Router();
const newItemController = require("../controllers/itemController/NewItemController");
const recommendationController = require("../controllers/itemController/RecommendationController");
const { locationBasedPricingMiddleware } = require("../middleware/locationPricingMiddleware");

// Search products endpoint - must be before other routes to avoid conflicts
router.get("/search", (req, res) => {
  console.log("🔍 Search route hit with query:", req.query.query);
  newItemController.searchProducts(req, res);
});

// Phase 1: Create basic product
router.post("/basic-product", (req, res) => {
  console.log("Basic product route hit");
  newItemController.createBasicProduct(req, res);
});

// Phase 2: Update product with draft configuration
router.put("/:itemId/draft-configuration", (req, res) => {
  newItemController.updateDraftConfiguration(req, res);
});

// Phase 5: Update product status (draft → schedule → live)
router.put("/:itemId/status", (req, res) => {
  newItemController.updateProductStatus(req, res);
});

// Get products by status (draft, live, scheduled)
router.get("/status/:status", (req, res) => {
  newItemController.getProductsByStatus(req, res);
});

// Get items by subcategory (with location-based pricing)
router.get("/subcategory/:subCategoryId", locationBasedPricingMiddleware, (req, res) => {
  newItemController.getItemsBySubCategory(req, res);
});

// Get latest items by subcategory (with location-based pricing)
router.get("/latest-items/:subCategoryId", locationBasedPricingMiddleware, (req, res) => {
  newItemController.getLatestItemsBySubCategory(req, res);
});

// Update category and subcategory assignment for an item
router.put("/:itemId/category-assignment", (req, res) => {
  newItemController.updateItemCategoryAssignment(req, res);
});

// Standard CRUD operations (with location-based pricing for GET requests)
router.get("/", locationBasedPricingMiddleware, newItemController.getAllItems);
router.get("/:itemId", locationBasedPricingMiddleware, newItemController.getItemById);
router.put("/:itemId", newItemController.updateItem);
router.delete("/:itemId", newItemController.deleteItem);

// Recommendation Settings Routes
router.get("/:itemId/recommendation-settings", recommendationController.getRecommendationSettings);
router.put("/:itemId/recommendation-settings", recommendationController.updateRecommendationSettings);

// Product Management Settings Routes
router.get("/:itemId/management-settings", recommendationController.getProductManagementSettings);
router.put("/:itemId/management-settings", recommendationController.updateProductManagementSettings);

// Bulk operations
router.put("/bulk/management-settings", recommendationController.bulkUpdateProductSettings);

module.exports = router;
