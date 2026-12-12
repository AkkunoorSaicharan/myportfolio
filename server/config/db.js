import mongoose from 'mongoose';

let lastConnectionError = null;
let connectionPromise = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/saicharan_portfolio';

  connectionPromise = mongoose
    .connect(uri, {
      serverSelectionTimeoutMS: 5000,
    })
    .then(() => {
      lastConnectionError = null;
      console.log(`[MongoDB] Connected to ${mongoose.connection.name}`);
      return true;
    })
    .catch((err) => {
      lastConnectionError = err.message;
      connectionPromise = null;
      console.warn(`[MongoDB] Connection unavailable: ${err.message}`);
      return false;
    });

  return connectionPromise;
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function getDbStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return {
    connected: mongoose.connection.readyState === 1,
    state: states[mongoose.connection.readyState] || 'unknown',
    database: mongoose.connection.name || null,
    error: lastConnectionError,
  };
}
