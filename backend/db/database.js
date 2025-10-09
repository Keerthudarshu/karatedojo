const mysql = require('mysql2/promise');
const path = require('path');

// Load .env from the project root
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

// Debug logging
console.log('🔍 Environment variables loaded:');
console.log('- MYSQL_PASSWORD:', process.env.MYSQL_PASSWORD ? '***' : 'undefined');
console.log('- .env path:', path.resolve(__dirname, '../../.env'));

const pool = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: 'karate',
  multipleStatements: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Create database if it doesn't exist
const createDatabase = async () => {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: process.env.MYSQL_PASSWORD || ''
    });
    
    await connection.execute('CREATE DATABASE IF NOT EXISTS karate');
    await connection.end();
    console.log('✅ Database "karate" created or already exists');
  } catch (error) {
    console.error('❌ Error creating database:', error);
    throw error;
  }
};

const query = async (text, params) => {
  try {
    const [rows] = await pool.execute(text, params);
    return { rows };
  } catch (error) {
    throw error;
  }
};

const initializeDatabase = async () => {
  try {
    // First create the database
    await createDatabase();
    
    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Remove comments and split by semicolon
    const cleanedSchema = schema
      .split('\n')
      .filter(line => !line.trim().startsWith('--') && line.trim() !== '')
      .join('\n');
    
    const statements = cleanedSchema
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && stmt.length > 10); // Filter out very short statements
    
    console.log(`📝 Executing ${statements.length} SQL statements...`);
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement) {
        try {
          console.log(`🔄 Executing: ${statement.substring(0, 50)}...`);
          await pool.execute(statement);
          console.log(`✅ Statement ${i + 1}/${statements.length} executed successfully`);
        } catch (error) {
          console.error(`❌ Error executing statement ${i + 1}:`, statement.substring(0, 100) + '...');
          console.error('Error:', error.message);
          // Continue with other statements for indexes, but throw for tables
          if (statement.toUpperCase().includes('CREATE TABLE')) {
            throw error;
          }
        }
      }
    }
    
    console.log('✅ Database schema initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  }
};

module.exports = {
  query,
  pool,
  initializeDatabase
};
