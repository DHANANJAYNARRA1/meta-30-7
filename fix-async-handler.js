import fs from 'fs';
import path from 'path';

const controllersDir = './server/controllers';
const replacement = `// Simple async handler replacement
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};`;

// Get all JS files in controllers directory
const files = fs.readdirSync(controllersDir).filter(file => file.endsWith('.js'));

files.forEach(file => {
  const filePath = path.join(controllersDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace the import statement
  if (content.includes("import asyncHandler from 'express-async-handler';")) {
    content = content.replace("import asyncHandler from 'express-async-handler';", replacement);
    fs.writeFileSync(filePath, content);
    console.log(`✅ Fixed ${file}`);
  }
});

console.log('🎉 All controllers fixed!');