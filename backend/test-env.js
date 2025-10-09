const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

console.log('Testing environment variables:');
console.log('MYSQL_PASSWORD:', process.env.MYSQL_PASSWORD);
console.log('BACKEND_PORT:', process.env.BACKEND_PORT);
console.log('.env file path:', path.resolve(__dirname, '../.env'));

// Test file existence
const fs = require('fs');
const envPath = path.resolve(__dirname, '../.env');
console.log('File exists:', fs.existsSync(envPath));

if (fs.existsSync(envPath)) {
  console.log('File content:');
  console.log(fs.readFileSync(envPath, 'utf8'));
}