const { Pool } = require('pg');
const QRCode = require('qrcode');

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
      // Get all students
      const result = await pool.query('SELECT * FROM students ORDER BY created_at DESC');
      
      res.status(200).json({
        success: true,
        students: result.rows
      });
    } else if (req.method === 'POST') {
      // Add new student
      const { name, branch, course, age, belt_level, phone, email } = req.body;

      if (!name || !branch || !course) {
        return res.status(400).json({
          success: false,
          error: 'Name, branch, and course are required'
        });
      }

      // Generate student ID
      const branchPrefix = branch.substring(0, 3).toLowerCase();
      const timestamp = Date.now().toString().slice(-6);
      const studentId = `${branchPrefix}-${timestamp}`;

      // Generate QR code
      const qrData = JSON.stringify({
        id: studentId,
        name,
        branch,
        course,
        belt: belt_level || 'White'
      });
      const qrCodeDataUrl = await QRCode.toDataURL(qrData);

      // Insert student
      const result = await pool.query(
        'INSERT INTO students (student_id, name, branch, course, age, belt_level, phone, email, qr_code) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id',
        [studentId, name, branch, course, age, belt_level || 'White', phone, email, qrCodeDataUrl]
      );

      res.status(201).json({
        success: true,
        message: 'Student added successfully',
        studentId: studentId,
        qrCode: qrCodeDataUrl
      });
    } else {
      res.status(405).json({ success: false, error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Students API error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}