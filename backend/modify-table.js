const mysql = require('mysql2/promise');
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function modifyTable() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: 'karate'
    });
    
    console.log('Modifying students table...');
    await connection.execute('ALTER TABLE students MODIFY COLUMN qr_code TEXT');
    console.log('✅ Table modified successfully');
    
    await connection.end();
  } catch (error) {
    console.error('❌ Error modifying table:', error);
  }
}

modifyTable();