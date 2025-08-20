import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;
  
  if (!mongoUri) {
    console.error('FATAL ERROR: MONGO_URI is not defined in your .env file.');
    throw new Error('MONGO_URI is not defined.');
  }

  console.log('MongoDB URI found, attempting connection...');
  
  try {
    // Add only non-deprecated connection options
    const options = {
      serverSelectionTimeoutMS: 30000, // Increase timeout to 30 seconds
      socketTimeoutMS: 45000, // Increase socket timeout to 45 seconds
    };

    console.log('Connecting to MongoDB with options:', JSON.stringify(options));
    const conn = await mongoose.connect(mongoUri, options);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log('✅ MongoDB connected successfully');
    return conn;
  } catch (error) {
    console.error(`FATAL DB CONNECTION ERROR: ${error.message}`);
    // Log more detailed error information
    if (error.name === 'MongooseServerSelectionError') {
      console.error('This error often occurs when your IP is not whitelisted in MongoDB Atlas.');
      console.error('Please add your current IP address to the MongoDB Atlas IP whitelist.');
      console.error('You can also try using a local MongoDB instance or updating your MongoDB Atlas network settings.');
    }
    // Re-throw the error to be caught by the server startup logic.
    throw error;
  }
};

export default connectDB;
