// Cleanup script to end all active chat sessions
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.development' });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_LOCAL_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const ChatSession = require('./src/models/ChatSession');

const cleanupActiveSessions = async () => {
  try {
    // Find all active sessions
    const activeSessions = await ChatSession.find({ status: 'active' });
    console.log(`Found ${activeSessions.length} active sessions`);

    if (activeSessions.length === 0) {
      console.log('No active sessions to clean up');
      return;
    }

    // End all active sessions
    const result = await ChatSession.updateMany(
      { status: 'active' },
      { 
        status: 'ended',
        endTime: new Date(),
        endedBy: 'system'
      }
    );

    console.log(`✅ Ended ${result.modifiedCount} active sessions`);

    // List the sessions that were ended
    activeSessions.forEach(session => {
      console.log(`- Session: ${session.sessionId} (User: ${session.userInfo?.name || 'Unknown'})`);
    });

  } catch (error) {
    console.error('❌ Error cleaning up sessions:', error);
  }
};

const main = async () => {
  await connectDB();
  await cleanupActiveSessions();
  await mongoose.connection.close();
  console.log('✅ Cleanup completed');
  process.exit(0);
};

main();
