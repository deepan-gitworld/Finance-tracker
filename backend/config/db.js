const mongoose = require('mongoose');

/**
 * Connect to local MongoDB instance.
 * Runs 100% locally with zero external API or cloud dependencies.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/personal_finance';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected (Local): ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error('Make sure local MongoDB is running (e.g., brew services start mongodb-community)');
    process.exit(1);
  }
}

module.exports = connectDB;
