import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error(
      'MONGO_URI is not configured. Set MONGO_URI in server/.env (e.g. mongodb://127.0.0.1:27017/poshanscan).'
    );
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}
