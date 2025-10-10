const { Pool } = require('pg');
const path = require('path');

// Load .env from the project root
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

// Debug logging
console.log('🔍 Environment variables loaded:');
console.log('- DATABASE_URL:', process.env.DATABASE_URL ? '***' : 'undefined');
console.log('- .env path:', path.resolve(__dirname, '../../.env'));

// PostgreSQL connection configuration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

const query = async (text, params) => {
  try {
    const result = await pool.query(text, params);
    return { rows: result.rows };
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

const initializeDatabase = async () => {
  try {
    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, 'postgres-schema.sql');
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
    
    console.log(`📝 Executing ${statements.length} PostgreSQL statements...`);
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement) {
        try {
          console.log(`🔄 Executing: ${statement.substring(0, 50)}...`);
          await pool.query(statement);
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
    
    console.log('✅ PostgreSQL database schema initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing PostgreSQL database:', error);
    throw error;
  }
};

// Test database connection
const testConnection = async () => {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('✅ PostgreSQL connection successful:', result.rows[0]);
    return true;
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error.message);
    return false;
  }
};

module.exports = {
  query,
  pool,
  initializeDatabase,
  testConnection
};