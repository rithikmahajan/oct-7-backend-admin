const mongoose = require('mongoose');

// Test the ChatRating model validation after our changes
async function testChatRatingValidation() {
  try {
    console.log('🧪 Testing ChatRating model validation...');
    
    // Connect to database (adjust connection string as needed)
    const dbUrl = process.env.DATABASE_URL || 'mongodb://localhost:27017/your-db-name';
    await mongoose.connect(dbUrl);
    console.log('✅ Connected to database');

    const ChatRating = require('./src/models/ChatRating');
    const ChatSession = require('./src/models/ChatSession');

    // Test 1: Create rating with minimal data (phone auth user)
    console.log('\n📱 Test 1: Phone auth user with minimal data');
    const testRating1 = new ChatRating({
      ratingId: ChatRating.generateRatingId(),
      sessionId: 'test_session_phone_123',
      sessionRef: new mongoose.Types.ObjectId(),
      userInfo: {
        name: 'Phone User (1234)',
        authMethod: 'phone',
        phone: '+1234567890',
        isGuest: false
      },
      adminInfo: {
        name: 'Support'
      },
      rating: 4,
      feedback: 'Good support',
      timestamp: new Date()
    });

    const validation1 = testRating1.validateSync();
    if (validation1) {
      console.log('❌ Validation failed for phone user:', validation1.errors);
    } else {
      console.log('✅ Phone user validation passed');
    }

    // Test 2: Create rating with Apple auth (no email)
    console.log('\n🍎 Test 2: Apple auth user (no email)');
    const testRating2 = new ChatRating({
      ratingId: ChatRating.generateRatingId(),
      sessionId: 'test_session_apple_123',
      sessionRef: new mongoose.Types.ObjectId(),
      userInfo: {
        name: 'Apple User',
        authMethod: 'apple',
        isGuest: false
      },
      adminInfo: {
        name: 'Support'
      },
      rating: 5,
      feedback: 'Excellent',
      timestamp: new Date()
    });

    const validation2 = testRating2.validateSync();
    if (validation2) {
      console.log('❌ Validation failed for Apple user:', validation2.errors);
    } else {
      console.log('✅ Apple user validation passed');
    }

    // Test 3: Create rating with Google auth (has email)
    console.log('\n📧 Test 3: Google auth user (with email)');
    const testRating3 = new ChatRating({
      ratingId: ChatRating.generateRatingId(),
      sessionId: 'test_session_google_123',
      sessionRef: new mongoose.Types.ObjectId(),
      userInfo: {
        name: 'John Doe',
        email: 'john@gmail.com',
        authMethod: 'google',
        isGuest: false
      },
      adminInfo: {
        name: 'Support'
      },
      rating: 3,
      timestamp: new Date()
    });

    const validation3 = testRating3.validateSync();
    if (validation3) {
      console.log('❌ Validation failed for Google user:', validation3.errors);
    } else {
      console.log('✅ Google user validation passed');
    }

    console.log('\n🎉 All validation tests completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from database');
  }
}

if (require.main === module) {
  testChatRatingValidation();
}

module.exports = { testChatRatingValidation };
