// Import required dependencies
const express = require("express"); // Express framework for routing
const {
  getOrdersByUser,
  getOrderById,
  cancelOrder,
  getExchangeOrdersByUser,
  createReturnOrder,
  getReturnOrdersByUser,
  createExchangeOrder,
  getDeliveredOrdersByUser,
  getAllOrdersSorted,
  authenticateShiprocket,
  getShiprocketTracking,
  getOrderStatusCounts,
  getDeliveryOptionsAndCurrency,
  convertPricesForUser,
  // New Shiprocket API endpoints
  createShiprocketOrder,
  generateAWB,
  trackShipmentByOrderId,
  processReturnAWB,
  checkServiceability,
} = require("../controllers/paymentController/OrderController"); // Controller for order-related logic
const { verifyToken } = require("../middleware/VerifyToken"); // Middleware to verify JWT tokens
const { cartPricingMiddleware } = require("../middleware/locationPricingMiddleware"); // Location-based pricing middleware
const multer = require("multer"); // Middleware for handling file uploads

// Initialize an Express router instance
const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage(); // Store files in memory (not on disk) for direct upload to S3
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Limit each file to 10MB
}).array("images", 3); // Handle up to 3 files in the 'images' field

// Define order-related API endpoints
router
  // GET /api/orders/getAllByUser
  // Retrieves all orders for the authenticated user (with currency conversion)
  .get("/getAllByUser", verifyToken, cartPricingMiddleware, getOrdersByUser)

  // GET /api/orders/user
  // Retrieves all orders for the authenticated user (frontend compatibility route)
  .get("/user", verifyToken, cartPricingMiddleware, getOrdersByUser)

  // GET /api/orders/delivery-options
  // Get delivery options and currency info based on user location (PUBLIC - no auth required)
  // IMPORTANT: This route MUST be before /:orderId to prevent path conflicts
  .get("/delivery-options", getDeliveryOptionsAndCurrency)

  // GET /api/orders/:orderId
  // Retrieves a specific order by ID for the authenticated user (with currency conversion)
  .get("/:orderId", verifyToken, cartPricingMiddleware, getOrderById)

  // POST /api/orders/cancel/:order_id
  // Cancels a specific order by its ID (no file upload required)
  .post("/cancel/:order_id", cancelOrder)

  // GET /api/orders/getAllOrder
  // Retrieves all orders, sorted (likely for admin use, authenticated)
  .get("/getAllOrder", verifyToken, cartPricingMiddleware, getAllOrdersSorted)

  // POST /api/orders/shiprocket/auth
  // Authenticates with Shiprocket API (no file upload required)
  .post("/shiprocket/auth", authenticateShiprocket)

  // GET /api/orders/shiprocket/track/:awbCode
  // Retrieves tracking information from Shiprocket by AWB code (no file upload)
  .get("/shiprocket/track/:awbCode", getShiprocketTracking)

  // GET /api/orders/delivered
  // Retrieves delivered orders for the authenticated user
  .get("/delivered", verifyToken, getDeliveredOrdersByUser)

  // GET /api/orders/exchange-orders
  // Retrieves exchange orders for the authenticated user
  .get("/exchange-orders", verifyToken, getExchangeOrdersByUser)

  // GET /api/orders/return-orders
  // Retrieves return orders for the authenticated user
  .get("/return-orders", verifyToken, getReturnOrdersByUser)

  // GET /api/orders/status-counts
  // Retrieves counts of orders by status (e.g., pending, delivered) for the authenticated user
  .get("/status-counts", verifyToken, getOrderStatusCounts)

  // POST /api/orders/exchange
  // Creates an exchange order with optional image uploads (up to 3 images)
  .post("/exchange", verifyToken, upload, createExchangeOrder)

  // POST /api/orders/return
  // Creates a return order with optional image uploads (up to 3 images)
  .post("/return", verifyToken, upload, createReturnOrder)

  // POST /api/orders/convert-prices
  // Convert prices to user's currency for display
  .post("/convert-prices", convertPricesForUser)

  // =====================================
  // NEW SHIPROCKET API ENDPOINTS
  // =====================================

  // POST /api/orders/create-shiprocket-order/:orderId
  // Creates a new shipment in Shiprocket for the given order
  .post("/create-shiprocket-order/:orderId", verifyToken, createShiprocketOrder)

  // POST /api/orders/generate-awb/:orderId
  // Generates AWB for an existing Shiprocket shipment
  .post("/generate-awb/:orderId", verifyToken, generateAWB)

  // GET /api/orders/track-shipment/:orderId
  // Tracks shipment status using the order's AWB code
  .get("/track-shipment/:orderId", verifyToken, trackShipmentByOrderId)

  // POST /api/orders/process-return-awb/:orderId
  // Processes return AWB generation for return requests
  .post("/process-return-awb/:orderId", verifyToken, processReturnAWB)

  // POST /api/orders/check-serviceability
  // Checks courier serviceability between pickup and delivery pincodes
  .post("/check-serviceability", checkServiceability);

// Export the router for use in the main Express app
module.exports = router;