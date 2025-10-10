const { Pool } = require('pg');

// PostgreSQL connection configuration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { 
    rejectUnauthorized: false,
    sslmode: 'require'
  } : false,
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 5000,
  query_timeout: 10000,
  statement_timeout: 10000,
});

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
    if (req.method === 'GET') {
      // Get fee records
      const result = await pool.query(`
        SELECT f.*, s.name as student_name, s.course, s.branch 
        FROM fees f 
        LEFT JOIN students s ON f.student_id = s.student_id 
        ORDER BY f.due_date DESC
      `);
      
      res.status(200).json({
        success: true,
        fees: result.rows
      });
    } else if (req.method === 'POST') {
      // Add fee record
      const { student_id, amount, due_date, month, year } = req.body;

      if (!student_id || !amount || !due_date) {
        return res.status(400).json({
          success: false,
          error: 'Student ID, amount, and due date are required'
        });
      }

      // Insert fee record using PostgreSQL syntax
      const result = await pool.query(
        'INSERT INTO fees (student_id, amount, due_date, month, year) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (student_id, month, year) DO NOTHING RETURNING id',
        [student_id, amount, due_date, month, year]
      );

      res.status(201).json({
        success: true,
        message: 'Fee record added successfully',
        id: result.rows[0]?.id
      });
    } else {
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