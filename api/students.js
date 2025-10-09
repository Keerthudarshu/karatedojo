const mysql = require('mysql2/promise');
const QRCode = require('qrcode');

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
      // Get all students
      const [rows] = await connection.execute('SELECT * FROM students ORDER BY created_at DESC');
      await connection.end();
      
      res.status(200).json({
        success: true,
        students: rows
      });
    } else if (req.method === 'POST') {
      // Add new student
      const { name, branch, course, age, belt_level, phone, email } = req.body;

      if (!name || !branch || !course) {
        await connection.end();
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
      const [result] = await connection.execute(
        'INSERT INTO students (student_id, name, branch, course, age, belt_level, phone, email, qr_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [studentId, name, branch, course, age, belt_level || 'White', phone, email, qrCodeDataUrl]
      );

      await connection.end();

      res.status(201).json({
        success: true,
        message: 'Student added successfully',
        studentId: studentId,
        qrCode: qrCodeDataUrl
      });
    } else {
      await connection.end();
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