const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function testConnection() {
  console.log('🔍 Testing MySQL connection...');
  console.log('Configuration:');
  console.log('- Host: localhost');
  console.log('- Port: 3306');
  console.log('- User: root');
  console.log('- Password:', process.env.MYSQL_PASSWORD ? '***hidden***' : '(empty)');
  console.log('- Env file path:', path.join(__dirname, '..', '.env'));
  
  try {
    // Test basic connection first
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: process.env.MYSQL_PASSWORD || ''
    });
    
    console.log('✅ Successfully connected to MySQL server!');
    
    // Test creating database
    await connection.execute('CREATE DATABASE IF NOT EXISTS karate');
    console.log('✅ Database "karate" created or already exists');
    
    // Test using the database
    await connection.execute('USE karate');
    console.log('✅ Successfully selected "karate" database');
    
    await connection.end();
    console.log('✅ Connection test completed successfully!');
    console.log('\n🚀 You can now run "node server.js" to start the application');
    
  } catch (error) {
    console.error('❌ Connection test failed:');
    console.error('Error:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 Troubleshooting tips:');
      console.log('1. Make sure MySQL is installed and running');
      console.log('2. Check if your MySQL password is correct in the .env file');
      console.log('3. Try setting MYSQL_PASSWORD= (empty) in .env file');
      console.log('4. For XAMPP users, the default password is usually empty');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 MySQL server is not running or not installed');
      console.log('1. Install MySQL Server or XAMPP');
      console.log('2. Make sure MySQL service is started');
      console.log('3. Check if MySQL is running on port 3306');
    }
  }
}

testConnection();