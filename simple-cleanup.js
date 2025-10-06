const mongoose = require('mongoose');

// ChatSession schema for cleanup
const chatSessionSchema = new mongoose.Schema({
  sessionId: String,
  status: String,
  endedAt: Date,
  endedBy: String
});

const ChatSession = mongoose.model('ChatSession', chatSessionSchema);

async function cleanupActiveSessions() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/yoraadb');
    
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
    
    process.exit(0);
    
  } catch (error) {
    console.error('Error cleaning up sessions:', error);
    process.exit(1);
  }
}

cleanupActiveSessions();
