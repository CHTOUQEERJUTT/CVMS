const mongoose = require('mongoose');

// Connect once at startup so Mongoose reuses its connection pool across requests
async function connectDB() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cvms_part2';
  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected:', mongoose.connection.name);
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
