const mysql = require('mysql2/promise');

// Database connection configuration
const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '1234',
  database: 'karate',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
};

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    const connection = await mysql.createConnection(dbConfig);

    if (req.method === 'GET') {
      // Get fee records
      const [rows] = await connection.execute(`
        SELECT f.*, s.name as student_name, s.course, s.branch 
        FROM fees f 
        LEFT JOIN students s ON f.student_id = s.student_id 
        ORDER BY f.due_date DESC
      `);
      await connection.end();
      
      res.status(200).json({
        success: true,
        fees: rows
      });
    } else if (req.method === 'POST') {
      // Add fee record
      const { student_id, amount, due_date, status, payment_date, payment_method, notes } = req.body;

      if (!student_id || !amount || !due_date) {
        await connection.end();
        return res.status(400).json({
          success: false,
          error: 'Student ID, amount, and due date are required'
        });
      }

      // Insert fee record
      const [result] = await connection.execute(
        'INSERT INTO fees (student_id, amount, due_date, status, payment_date, payment_method, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [student_id, amount, due_date, status || 'pending', payment_date, payment_method, notes]
      );

      await connection.end();

      res.status(201).json({
        success: true,
        message: 'Fee record added successfully'
      });
    } else {
      await connection.end();
      res.status(405).json({ success: false, error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Fees API error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}