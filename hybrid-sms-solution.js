// Alternative SMS Implementation for Production
// Use this if Firebase SMS continues to fail

const admin = require('firebase-admin');
const twilio = require('twilio'); // Alternative SMS provider

class HybridAuthService {
  constructor() {
    // Firebase for verification logic
    this.admin = admin;
    
    // Twilio for actual SMS delivery (more reliable in India)
    this.twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }

  async sendSMSWithTwilio(phoneNumber, otp) {
    try {
      const message = await this.twilioClient.messages.create({
        body: `${otp} is your verification code for Yoraa Admin Panel. Valid for 5 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER, // Twilio number
        to: phoneNumber
      });
      
      console.log('✅ SMS sent via Twilio:', message.sid);
      return { success: true, messageId: message.sid };
    } catch (error) {
      console.error('❌ Twilio SMS error:', error);
      return { success: false, error: error.message };
    }
  }

  async verifyWithFirebase(idToken) {
    // Still use Firebase for verification
    try {
      const decodedToken = await this.admin.auth().verifyIdToken(idToken);
      return { success: true, user: decodedToken };
    } catch (error) {
      console.error('❌ Firebase verification error:', error);
      return { success: false, error: error.message };
    }
  }
}

// Usage Example:
// 1. Generate OTP on backend
// 2. Send via Twilio SMS
// 3. Verify OTP matches
// 4. Create Firebase custom token
// 5. Return to frontend for admin login

module.exports = HybridAuthService;
