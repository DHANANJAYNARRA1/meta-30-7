import { spawn } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

// Function to log with timestamp and color
const log = (message, color = colors.reset) => {
  const timestamp = new Date().toISOString();
  console.log(`${colors.dim}[${timestamp}]${colors.reset} ${color}${message}${colors.reset}`);
};

// Function to start the server
const startServer = () => {
  log('Starting server...', colors.cyan);
  
  const serverProcess = spawn('npm', ['run', 'dev:server'], {
    cwd: __dirname,
    stdio: 'pipe',
    shell: true
  });

  let serverStarted = false;
  let mongoConnected = false;
  
  serverProcess.stdout.on('data', (data) => {
    const output = data.toString();
    
    // Check for MongoDB connection success
    if (output.includes('MongoDB Connected:')) {
      log('MongoDB connection established!', colors.green);
      mongoConnected = true;
    }
    
    // Check for server start success
    if (output.includes('Server running in')) {
      log('Server started successfully!', colors.green);
      serverStarted = true;
      
      // If both MongoDB and server are ready, start the client
      if (mongoConnected && serverStarted) {
        startClient();
      }
    }
    
    // Log server output with cyan color
    console.log(`${colors.cyan}[SERVER] ${output.trim()}${colors.reset}`);
  });

  serverProcess.stderr.on('data', (data) => {
    const error = data.toString();
    console.error(`${colors.red}[SERVER ERROR] ${error.trim()}${colors.reset}`);
  });

  serverProcess.on('close', (code) => {
    if (code !== 0) {
      log(`Server process exited with code ${code}`, colors.red);
    }
  });

  // Set a timeout to check if MongoDB connected
  setTimeout(() => {
    if (!mongoConnected) {
      log('MongoDB connection timeout. Please check your MongoDB connection settings.', colors.red);
    }
    
    if (!serverStarted) {
      log('Server failed to start within the expected time.', colors.red);
    }
    
    // Start client anyway after timeout
    if (!serverStarted || !mongoConnected) {
      log('Starting client despite server issues...', colors.yellow);
      startClient();
    }
  }, 10000); // 10 second timeout

  return serverProcess;
};

// Function to start the client
const startClient = () => {
  log('Starting client...', colors.magenta);
  
  const clientProcess = spawn('npm', ['run', 'dev:client'], {
    cwd: __dirname,
    stdio: 'pipe',
    shell: true
  });

  clientProcess.stdout.on('data', (data) => {
    const output = data.toString();
    console.log(`${colors.magenta}[CLIENT] ${output.trim()}${colors.reset}`);
  });

  clientProcess.stderr.on('data', (data) => {
    const error = data.toString();
    console.error(`${colors.red}[CLIENT ERROR] ${error.trim()}${colors.reset}`);
  });

  clientProcess.on('close', (code) => {
    if (code !== 0) {
      log(`Client process exited with code ${code}`, colors.red);
    }
  });

  return clientProcess;
};

// Handle process termination
process.on('SIGINT', () => {
  log('Shutting down all processes...', colors.yellow);
  process.exit();
});

// Start the application
log('Starting application...', colors.bright);
startServer();