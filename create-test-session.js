const mongoose = require('mongoose');

async function createTestSession() {
  try {
    console.log('🚀 Creating test chat session...');
    
    // Connect to database
    const dbUrl = process.env.DATABASE_URL || process.env.MONGODB_URI || 'mongodb://localhost:27017/yoraa-admin';
    await mongoose.connect(dbUrl);
    console.log('✅ Connected to database');

    const ChatSession = require('./src/models/ChatSession');
    
    const testSessionId = 'chat_1759757068380_2mk5paq64';
    
    // Check if session already exists
    const existingSession = await ChatSession.findOne({ sessionId: testSessionId });
    if (existingSession) {
      console.log('✅ Test session already exists:', testSessionId);
      return;
    }

    // Create test session
    const testSession = new ChatSession({
      sessionId: testSessionId,
      userInfo: {
        userId: null,
        name: 'Test User',
        email: 'test@example.com',
        authMethod: 'email',
        isGuest: false
      },
      adminInfo: {
        name: 'Support',
        email: null
      },
      status: 'ended', // Important: session needs to be ended to accept ratings
      startTime: new Date(Date.now() - 60000), // 1 minute ago
      endTime: new Date(), // Just ended
      duration: 60, // 60 seconds
      messageCount: 5,
      tags: ['general'],
      source: 'web_app'
    });

    await testSession.save();
    console.log('✅ Test session created successfully:', testSessionId);
    
  } catch (error) {
    console.error('❌ Error creating test session:', error);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  createTestSession();
}

module.exports = { createTestSession };
