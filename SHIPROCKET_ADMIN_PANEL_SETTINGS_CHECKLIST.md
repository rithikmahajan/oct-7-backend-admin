# 🚀 Shiprocket Admin Panel Settings Checklist

## 📋 Essential Settings to Enable API Access

### 1. 🔑 API Access & Permissions
**Location**: Settings → API Integration → API Access
- [ ] **Enable API Access**: Must be turned ON
- [ ] **API Rate Limits**: Check if there are any rate limit restrictions
- [ ] **API Version**: Ensure you're using the latest API version (v1/external)
- [ ] **IP Whitelisting**: Add your server IP addresses if required

### 2. 🏢 Account Verification Status
**Location**: Profile → Account Details
- [ ] **Business Verification**: Must be completed
- [ ] **KYC Documents**: All documents uploaded and verified
- [ ] **GST Details**: Registered and verified (if applicable)
- [ ] **Bank Account**: Verified and linked
- [ ] **PAN Card**: Verified

### 3. 📍 Pickup Locations (CRITICAL)
**Location**: Settings → Pickup Locations
- [ ] **Default Pickup Location**: Must have at least ONE active pickup location
- [ ] **Complete Address**: Full address with pincode
- [ ] **Contact Details**: Phone number and contact person
- [ ] **Pickup Location Status**: Must be "Active"
- [ ] **RTO Address**: Return address must be configured

### 4. 💰 Wallet & Billing
**Location**: Wallet → Recharge
- [ ] **Minimum Balance**: Maintain minimum ₹500-1000 balance
- [ ] **Auto-Recharge**: Enable if needed
- [ ] **Payment Method**: Valid payment method linked
- [ ] **Billing Address**: Complete billing address

### 5. 🔐 API Credentials
**Location**: Settings → API Integration
- [ ] **API Key**: Active and not expired
- [ ] **API Secret**: Generated and secure
- [ ] **Token Generation**: Working (we've verified this ✅)
- [ ] **Webhook URLs**: Configure if using webhooks

### 6. 📦 Order Management Settings
**Location**: Settings → Order Management
- [ ] **Order Processing**: Enable automatic order processing
- [ ] **Channel Integration**: API channel should be enabled
- [ ] **Order Sources**: External API should be allowed
- [ ] **Auto-Assign Courier**: Enable if needed

### 7. 🚚 Shipping & Courier Settings
**Location**: Settings → Shipping
- [ ] **Courier Partners**: At least one courier partner activated
- [ ] **Service Types**: Enable required services (Surface, Express, etc.)
- [ ] **COD Settings**: Configure if using Cash on Delivery
- [ ] **Insurance**: Enable if needed

### 8. 📊 Plan & Subscription
**Location**: Billing → Current Plan
- [ ] **Plan Type**: Check if current plan includes API access
- [ ] **API Call Limits**: Verify monthly API call limits
- [ ] **Feature Access**: Ensure order creation is included
- [ ] **Subscription Status**: Active and not expired

### 9. 🔧 Advanced Settings
**Location**: Settings → Advanced
- [ ] **Manifest Generation**: Enable automatic manifest
- [ ] **Label Generation**: Enable automatic label printing
- [ ] **NDR Management**: Configure Non-Delivery Report settings
- [ ] **RTO Handling**: Configure Return to Origin settings

### 10. 🎯 Channel Settings
**Location**: Channels → API Channel
- [ ] **API Channel Status**: Should be "Active"
- [ ] **Channel Permissions**: Full permissions for order management
- [ ] **Channel Configuration**: Properly configured

## 🔍 How to Check These Settings

### Step 1: Login to Shiprocket Panel
1. Go to: https://app.shiprocket.in/
2. Login with your credentials

### Step 2: Navigate to Settings
1. Click on "Settings" in the left sidebar
2. Check each section mentioned above

### Step 3: Verify API Access
1. Go to Settings → API Integration
2. Check if "API Access" toggle is ON
3. Verify API credentials are active

### Step 4: Check Pickup Locations
1. Go to Settings → Pickup Locations
2. Ensure you have at least one ACTIVE location
3. Verify all address details are complete

## 🚨 Common Issues & Solutions

### Issue 1: 403 Unauthorized Error
**Possible Causes:**
- API Access not enabled in panel
- Account not fully verified
- No active pickup locations
- Insufficient wallet balance

### Issue 2: 404 Not Found Errors
**Possible Causes:**
- Incorrect API endpoints
- Account doesn't have access to specific features
- Plan limitations

### Issue 3: Wallet Balance Issues
**Possible Causes:**
- Zero or negative balance
- Auto-recharge not configured
- Payment method expired

## 📞 Contact Shiprocket Support

If settings look correct but API still doesn't work:

**Support Options:**
- Email: support@shiprocket.in
- Phone: +91-11-4553-2299
- Chat: Available in admin panel
- Help Desk: Create ticket in panel

**Information to Provide:**
- Account email: [Your registered email]
- Error messages: 403 Unauthorized, 404 Not Found
- API endpoints trying to access
- Business verification status

## ✅ Priority Actions

**Immediate (Do First):**
1. ✅ Enable API Access in Settings
2. ✅ Add at least one Pickup Location
3. ✅ Verify account/business details
4. ✅ Maintain minimum wallet balance

**Secondary:**
1. Configure courier partners
2. Set up webhooks if needed
3. Enable advanced features
4. Optimize settings for your use case

## 🎯 Success Indicators

When everything is configured correctly:
- ✅ API token generates successfully (Already working)
- ✅ GET /orders returns order list (not 403)
- ✅ POST /orders/create works
- ✅ Pickup locations API returns data
- ✅ Wallet balance API works

---

**Note**: The most common cause of 403 errors with working authentication is missing pickup locations or API access not being enabled in the admin panel.
