const Wishlist = require("../../models/Wishlist");
const GuestWishlist = require("../../models/GuestWishlist");
const Item = require("../../models/Item");
const { ApiResponse } = require("../../utils/ApiResponse");

// ✅ Add an item to the wishlist (supports both authenticated and guest users)
exports.addToWishlist = async (req, res) => {
    console.log("inside", req.user); // Debugging user info

    try {
        console.log("inside", req.body); // Debugging request body
        const { itemId, sessionId } = req.body;
        const isAuthenticated = req.user && req.user._id;
        
        if (!isAuthenticated && !sessionId) {
            return res.status(400).json(ApiResponse(
                null, 
                "Either authentication or sessionId is required to add items to wishlist", 
                false, 
                400
            ));
        }

        const userId = isAuthenticated ? req.user._id : null;

        // Check if the item exists in the Item collection
        const itemExists = await Item.findById(itemId);
        if (!itemExists) {
            return res.status(404).json(ApiResponse(null, "Item not found", false, 404));
        }

        if (isAuthenticated) {
            // Authenticated user - use regular Wishlist model
            const alreadyInWishlist = await Wishlist.findOne({ user: userId, item: itemId });
            if (alreadyInWishlist) {
                return res.status(400).json(ApiResponse(null, "Item is already in wishlist", false, 400));
            }

            // Create and save new wishlist item
            const newWishlistItem = new Wishlist({ user: userId, item: itemId });
            await newWishlistItem.save();

            res.status(201).json(ApiResponse(newWishlistItem, "Item added to wishlist", true, 201));
        } else {
            // Guest user - use GuestWishlist model
            const alreadyInGuestWishlist = await GuestWishlist.findOne({ sessionId, item: itemId });
            if (alreadyInGuestWishlist) {
                return res.status(400).json(ApiResponse(null, "Item is already in guest wishlist", false, 400));
            }

            // Create and save new guest wishlist item
            const newGuestWishlistItem = new GuestWishlist({ 
                sessionId, 
                item: itemId,
                deviceId: req.headers['x-device-id'] // Optional device tracking
            });
            await newGuestWishlistItem.save();

            res.status(201).json(ApiResponse(newGuestWishlistItem, "Item added to guest wishlist", true, 201));
        }
    } catch (error) {
        res.status(500).json(ApiResponse(null, "Server error", false, 500));
    }
};

// ✅ Get all wishlist items (supports both authenticated and guest users) with pagination
exports.getWishlist = async (req, res) => {
    try {
        let { page, limit, sessionId } = req.query;
        const isAuthenticated = req.user && req.user._id;

        // Set default pagination values if not provided
        page = parseInt(page) || 1;
        limit = parseInt(limit) || 10;
        const skip = (page - 1) * limit;

        if (isAuthenticated) {
            const userId = req.user._id;
            // Fetch wishlist items with pagination and populate item details
            const wishlist = await Wishlist.find({ user: userId })
                .populate("item")
                .skip(skip)
                .limit(limit);

            // Get total wishlist count for pagination metadata
            const totalItems = await Wishlist.countDocuments({ user: userId });

            res.status(200).json(ApiResponse({
                wishlist,
                totalItems,
                totalPages: Math.ceil(totalItems / limit),
                currentPage: page
            }, "Wishlist retrieved successfully", true, 200));
        } else if (sessionId) {
            // Fetch guest wishlist items with pagination and populate item details
            const wishlist = await GuestWishlist.find({ sessionId })
                .populate("item")
                .skip(skip)
                .limit(limit);

            // Get total guest wishlist count for pagination metadata
            const totalItems = await GuestWishlist.countDocuments({ sessionId });

            res.status(200).json(ApiResponse({
                wishlist,
                totalItems,
                totalPages: Math.ceil(totalItems / limit),
                currentPage: page
            }, "Guest wishlist retrieved successfully", true, 200));
        } else {
            return res.status(400).json(ApiResponse(
                null, 
                "Either authentication or sessionId is required to get wishlist items", 
                false, 
                400
            ));
        }
    } catch (error) {
        res.status(500).json(ApiResponse(null, "Server error", false, 500));
    }
};

// ✅ Remove a specific item from the wishlist (supports both authenticated and guest users)
exports.removeFromWishlist = async (req, res) => {
    try {
        const itemId = req.params.itemId;
        const { sessionId } = req.query;
        const isAuthenticated = req.user && req.user._id;

        if (isAuthenticated) {
            const userId = req.user._id;
            // Remove the item from wishlist for the user
            const wishlistItem = await Wishlist.findOneAndDelete({ user: userId, item: itemId });
            if (!wishlistItem) {
                return res.status(404).json(ApiResponse(null, "Item not found in wishlist", false, 404));
            }

            res.status(200).json(ApiResponse(null, "Item removed from wishlist", true, 200));
        } else if (sessionId) {
            // Remove the item from guest wishlist
            const guestWishlistItem = await GuestWishlist.findOneAndDelete({ sessionId, item: itemId });
            if (!guestWishlistItem) {
                return res.status(404).json(ApiResponse(null, "Item not found in guest wishlist", false, 404));
            }

            res.status(200).json(ApiResponse(null, "Item removed from guest wishlist", true, 200));
        } else {
            return res.status(400).json(ApiResponse(
                null, 
                "Either authentication or sessionId is required to remove wishlist items", 
                false, 
                400
            ));
        }
    } catch (error) {
        res.status(500).json(ApiResponse(null, "Server error", false, 500));
    }
};

// ✅ Clear the entire wishlist (supports both authenticated and guest users)
exports.clearWishlist = async (req, res) => {
    try {
        const { sessionId } = req.query;
        const isAuthenticated = req.user && req.user._id;

        if (isAuthenticated) {
            const userId = req.user._id;
            // Delete all wishlist items for the current user
            await Wishlist.deleteMany({ user: userId });
            res.status(200).json(ApiResponse(null, "Wishlist cleared successfully", true, 200));
        } else if (sessionId) {
            // Delete all guest wishlist items for the current session
            await GuestWishlist.deleteMany({ sessionId });
            res.status(200).json(ApiResponse(null, "Guest wishlist cleared successfully", true, 200));
        } else {
            return res.status(400).json(ApiResponse(
                null, 
                "Either authentication or sessionId is required to clear wishlist", 
                false, 
                400
            ));
        }
    } catch (error) {
        res.status(500).json(ApiResponse(null, "Server error", false, 500));
    }
};

// ✅ Transfer guest wishlist to authenticated user (called after login/signup)
exports.transferGuestWishlist = async (req, res) => {
    try {
        const { sessionId } = req.body;
        const userId = req.user._id;

        if (!sessionId) {
            return res.status(400).json(ApiResponse(
                null, 
                "SessionId is required to transfer guest wishlist", 
                false, 
                400
            ));
        }

        // Transfer guest wishlist to user
        const transferResult = await GuestWishlist.transferToUser(sessionId, userId);

        if (transferResult.success) {
            res.status(200).json(ApiResponse(
                { transferredItems: transferResult.transferredItems }, 
                "Guest wishlist transferred successfully", 
                true, 
                200
            ));
        } else {
            res.status(500).json(ApiResponse(
                null, 
                "Error transferring guest wishlist: " + transferResult.error, 
                false, 
                500
            ));
        }
    } catch (error) {
        res.status(500).json(ApiResponse(null, "Error transferring guest wishlist", false, 500));
    }
};
