const User = require("../../models/User");
const UserProfile = require("../../models/UserProfile");
const mongoose = require("mongoose");

// ✅ Get the logged-in user's details
exports.getById = async (req, res) => {
    try {
        const id = req.user._id;
        console.log("Fetching user by ID:", id);

        // Validate if the ID is a valid MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
            console.log("Invalid ObjectId format:", id);
            return res.status(400).json({ message: 'Invalid user ID format' });
        }

        // Get user first, then check if it exists
        const user = await User.findById(id);
        
        if (!user) {
            console.log("User not found with ID:", id);
            return res.status(404).json({ message: 'User not found' });
        }

        // Convert to plain object and remove sensitive data
        const result = user.toObject();
        delete result.password;

        res.status(200).json(result);
    } catch (error) {
        console.error("Error fetching user by ID:", error);
        res.status(500).json({ message: 'Error getting your details, please try again later' });
    }
};

// ✅ Update a user's data by ID (typically for admin use)
exports.updateById = async (req, res) => {
    try {
        const { id } = req.params;

        // Update user with new data and return the updated object
        const updated = await User.findByIdAndUpdate(id, req.body, { new: true });
        
        if (!updated) {
            console.log("User not found for update with ID:", id);
            return res.status(404).json({ message: 'User not found' });
        }

        // Convert to plain object and remove sensitive data
        const result = updated.toObject();
        delete result.password;

        res.status(200).json(result);
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ message: 'Error updating user details, please try again later' });
    }
};

// ✅ Get all users with their profiles (excluding passwords)
exports.getAllUsers = async (req, res) => {
    try {
        // Fetch all user profiles and populate the related user info
        const users = await UserProfile.find({}, { password: 0 }).populate('user'); // Adjust field names if needed

        res.status(200).json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ message: "Error fetching users, please try again later" });
    }
};

// ✅ Get user's location preference for currency display
exports.getLocationPreference = async (req, res) => {
    try {
        const userId = req.user._id;
        
        // Try to get from user's addresses first
        const Address = require("../../models/Address");
        const addresses = await Address.find({ userId }).sort({ isDefault: -1 });
        
        if (addresses.length > 0) {
            const defaultAddress = addresses[0];
            const country = defaultAddress.country?.toLowerCase().trim();
            const isIndia = ['india', 'in'].includes(country);
            
            return res.json({
                success: true,
                data: {
                    countryCode: isIndia ? 'IN' : 'US',
                    currency: isIndia ? 'INR' : 'USD',
                    lastUpdated: defaultAddress.updatedAt,
                    source: 'address'
                }
            });
        }
        
        // Check if user has stored preference
        const user = await User.findById(userId);
        if (user && user.preferredCountry && user.preferredCurrency) {
            return res.json({
                success: true,
                data: {
                    countryCode: user.preferredCountry,
                    currency: user.preferredCurrency,
                    lastUpdated: user.locationUpdatedAt || user.updatedAt,
                    source: 'preference'
                }
            });
        }
        
        // Default to India if no address or preference
        res.json({
            success: true,
            data: {
                countryCode: 'IN',
                currency: 'INR',
                lastUpdated: new Date(),
                source: 'default'
            }
        });
    } catch (error) {
        console.error('Error getting location preference:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to get location preference',
            message: error.message 
        });
    }
};

// ✅ Set user's location preference for currency display
exports.setLocationPreference = async (req, res) => {
    try {
        const userId = req.user._id;
        const { countryCode, currency } = req.body;
        
        // Validate input
        if (!countryCode || !currency) {
            return res.status(400).json({
                success: false,
                error: 'countryCode and currency are required'
            });
        }
        
        // Validate currency values
        const validCurrencies = ['INR', 'USD'];
        const validCountries = ['IN', 'US', 'GB', 'CA', 'AU'];
        
        if (!validCurrencies.includes(currency) || !validCountries.includes(countryCode)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid countryCode or currency'
            });
        }
        
        // Update user preference
        await User.findByIdAndUpdate(userId, {
            preferredCountry: countryCode,
            preferredCurrency: currency,
            locationUpdatedAt: new Date()
        });
        
        res.json({
            success: true,
            message: 'Location preference updated successfully',
            data: {
                countryCode,
                currency,
                updatedAt: new Date()
            }
        });
    } catch (error) {
        console.error('Error setting location preference:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to set location preference',
            message: error.message 
        });
    }
};

// ✅ Get default location preference for public/unauthenticated users
exports.getPublicLocationPreference = async (req, res) => {
    try {
        const { country, location } = req.query;
        
        // Determine location from query params or default to India
        let userCountry = country || location || 'India';
        
        // Normalize country names
        const countryMappings = {
            'india': 'IN',
            'in': 'IN',
            'usa': 'US',
            'us': 'US',
            'united states': 'US',
            'uk': 'GB',
            'united kingdom': 'GB',
            'canada': 'CA',
            'australia': 'AU'
        };
        
        const normalizedCountry = countryMappings[userCountry.toLowerCase()] || 'IN';
        const currency = normalizedCountry === 'IN' ? 'INR' : 'USD';
        
        res.json({
            success: true,
            data: {
                countryCode: normalizedCountry,
                currency: currency,
                lastUpdated: new Date(),
                source: 'public_default'
            }
        });
    } catch (error) {
        console.error('Error getting public location preference:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to get location preference',
            message: error.message 
        });
    }
};
