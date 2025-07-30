import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;
  
  if (!mongoUri) {
    console.error('FATAL ERROR: MONGO_URI is not defined in your .env file.');
    throw new Error('MONGO_URI is not defined.');
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`FATAL DB CONNECTION ERROR: ${error.message}`);
    // Re-throw the error to be caught by the server startup logic.
    throw error;
  }
};

export default connectDB;
