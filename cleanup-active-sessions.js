const mongoose = require('mongoose');
const ChatSession = require('./src/models/ChatSession');

require('dotenv').config();

async function cleanupActiveSessions() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/yoraa_backend', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');
    
    // Find all active sessions
    const activeSessions = await ChatSession.find({ status: 'active' });
    console.log(`Found ${activeSessions.length} active sessions`);
    
    // End all active sessions
    const result = await ChatSession.updateMany(
      { status: 'active' },
      { 
        status: 'ended',
        endedAt: new Date(),
        endedBy: 'cleanup-script'
      }
    );
    
    console.log(`Updated ${result.modifiedCount} sessions to ended status`);
    
    // List all sessions for verification
    const allSessions = await ChatSession.find({}).sort({ createdAt: -1 }).limit(10);
    console.log('\nRecent sessions:');
    allSessions.forEach(session => {
      console.log(`- ${session.sessionId}: ${session.status} (${session.source || 'unknown'})`);
    });
    
  } catch (error) {
    console.error('Error cleaning up sessions:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

cleanupActiveSessions();
