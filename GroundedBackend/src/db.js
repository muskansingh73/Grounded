import mongoose from 'mongoose';
import { config } from './config.js';

mongoose.set('strictQuery', true);

export async function connectDb() {
  await mongoose.connect(config.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
}

export async function disconnectDb() {
  await mongoose.disconnect();
}

export const dbConnected = () => mongoose.connection.readyState === 1;