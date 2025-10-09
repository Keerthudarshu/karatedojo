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
      // Get attendance records
      const [rows] = await connection.execute(`
        SELECT a.*, s.name as student_name, s.course, s.branch 
        FROM attendance a 
        LEFT JOIN students s ON a.student_id = s.student_id 
        ORDER BY a.date DESC, a.time DESC
      `);
      await connection.end();
      
      res.status(200).json({
        success: true,
        attendance: rows
      });
    } else if (req.method === 'POST') {
      // Mark attendance
      const { student_id, date, time, status } = req.body;

      if (!student_id || !date) {
        await connection.end();
        return res.status(400).json({
          success: false,
          error: 'Student ID and date are required'
        });
      }

      // Insert attendance record
      const [result] = await connection.execute(
        'INSERT INTO attendance (student_id, date, time, status) VALUES (?, ?, ?, ?)',
        [student_id, date, time || new Date().toLocaleTimeString(), status || 'present']
      );

      await connection.end();

      res.status(201).json({
        success: true,
        message: 'Attendance marked successfully'
      });
    } else {
      await connection.end();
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