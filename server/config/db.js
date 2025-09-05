import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async (retries = 3) => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('❌ FATAL ERROR: MONGO_URI is not defined in your .env file.');
    console.error('Please check your .env file and ensure MONGO_URI is set.');
    console.error('Example: MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database');
    throw new Error('MONGO_URI is not defined.');
  }

  console.log('🔍 MongoDB URI found, attempting connection...');
  console.log(`📍 Connection string: ${mongoUri.replace(/:([^:@]{4})[^:@]*@/, ':$1****@')}`); // Hide password in logs

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      // Enhanced connection options for mongoose v8
      const options = {
        serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
        socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
        maxPoolSize: 10, // Maximum number of connections in the connection pool
        bufferCommands: false, // Disable mongoose buffering
      };

      console.log(`🔄 Attempt ${attempt}/${retries} - Connecting to MongoDB with options:`, JSON.stringify(options, null, 2));

      const conn = await mongoose.connect(mongoUri, options);

      console.log(`✅ MongoDB Connected Successfully!`);
      console.log(`📊 Host: ${conn.connection.host}`);
      console.log(`🗄️ Database: ${conn.connection.name}`);
      console.log(`🔌 Port: ${conn.connection.port || 'default'}`);
      console.log(`📈 Ready State: ${conn.connection.readyState} (1 = connected)`);

      // Handle connection events
      mongoose.connection.on('error', (err) => {
        console.error('❌ MongoDB connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('⚠️ MongoDB disconnected');
      });

      mongoose.connection.on('reconnected', () => {
        console.log('🔄 MongoDB reconnected');
      });

      return conn;

    } catch (error) {
      console.error(`❌ Attempt ${attempt}/${retries} failed:`, error.message);

      if (error.name === 'MongooseServerSelectionError') {
        console.error('\n🔧 TROUBLESHOOTING TIPS:');
        console.error('1. Check if your IP address is whitelisted in MongoDB Atlas');
        console.error('2. Verify your MongoDB username and password are correct');
        console.error('3. Ensure your network allows connections to MongoDB Atlas');
        console.error('4. Try using a local MongoDB instance: mongodb://localhost:27017/yourdb');
        console.error('5. Check if MongoDB Atlas cluster is running and accessible');
      }

      if (attempt === retries) {
        console.error(`\n💥 All ${retries} connection attempts failed.`);
        console.error('Please check your MongoDB configuration and network connectivity.');
        throw error;
      }

      // Wait before retrying (exponential backoff)
      const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
      console.log(`⏳ Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

export default connectDB;
