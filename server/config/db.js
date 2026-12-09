const mongoose = require('mongoose');
const { getRuntimeEnv } = require('./runtimeEnv');

/**
 * Global cached connection object to safely reuse MongoDB connections
 * across Vercel serverless cold/warm invocations without leaking sockets.
 */
let cached = global.__helperimmerseMongoose;

if (!cached) {
  cached = global.__helperimmerseMongoose = { conn: null, promise: null };
}

/**
 * Connects to MongoDB Atlas using MONGODB_URI.
 * Never silently falls back to an in-memory database.
 */
async function connectDB() {
  const uri = getRuntimeEnv().MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined.');
  }

  if (uri.includes('db_password')) {
    throw new Error(
      'MONGODB_URI still contains the placeholder "db_password". Please set your real MongoDB Atlas password in server/.env.'
    );
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      })
      .then((mongooseInstance) => {
        console.log('[MongoDB] Connected to MongoDB Atlas');
        return mongooseInstance;
      })
      .catch((err) => {
        cached.promise = null;
        console.error('[MongoDB] Connection error:', err.message);
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = connectDB;
