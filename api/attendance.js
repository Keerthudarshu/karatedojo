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
      // Get attendance records
      const result = await pool.query(`
        SELECT a.*, s.name as student_name, s.course, s.branch 
        FROM attendance a 
        LEFT JOIN students s ON a.student_id = s.student_id 
        ORDER BY a.date DESC, a.marked_at DESC
      `);
      
      res.status(200).json({
        success: true,
        attendance: result.rows
      });
    } else if (req.method === 'POST') {
      // Mark attendance
      const { student_id, date, status } = req.body;

      if (!student_id || !date) {
        return res.status(400).json({
          success: false,
          error: 'Student ID and date are required'
        });
      }

      // Insert attendance record using PostgreSQL syntax
      const result = await pool.query(
        'INSERT INTO attendance (student_id, date, status) VALUES ($1, $2, $3) ON CONFLICT (student_id, date) DO UPDATE SET status = $3, marked_at = CURRENT_TIMESTAMP RETURNING id',
        [student_id, date, status || 'Present']
      );

      res.status(201).json({
        success: true,
        message: 'Attendance marked successfully',
        id: result.rows[0].id
      });
    } else {
      res.status(405).json({ success: false, error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Attendance API error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}