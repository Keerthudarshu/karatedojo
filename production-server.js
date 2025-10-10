const express = require('express');
const cors = require('cors');
const path = require('path');
const { Pool } = require('pg');
const QRCode = require('qrcode');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || process.env.BACKEND_PORT || 3000;

// Debug environment variables
console.log('🔍 Environment check:');
console.log('- NODE_ENV:', process.env.NODE_ENV);
console.log('- DATABASE_URL defined:', !!process.env.DATABASE_URL);
console.log('- PORT:', PORT);

// PostgreSQL connection configuration with fallback
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_TPlhKVYf4Zn2@ep-autumn-shape-ads4uiae-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

console.log('🗄️ Using database connection:', DATABASE_URL.substring(0, 50) + '...');

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { 
    rejectUnauthorized: false,
    sslmode: 'require'
  },
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 5000,
  query_timeout: 10000,
  statement_timeout: 10000,
});

// Test database connection
const testConnection = async () => {
  try {
    console.log('🔄 Testing PostgreSQL connection...');
    const result = await pool.query('SELECT NOW() as current_time, version() as pg_version');
    console.log('✅ PostgreSQL connection successful!');
    console.log('📅 Server time:', result.rows[0].current_time);
    console.log('🗄️ PostgreSQL version:', result.rows[0].pg_version.substring(0, 50) + '...');
    return true;
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error.message);
    console.error('Connection details:', {
      code: error.code,
      errno: error.errno,
      syscall: error.syscall,
      address: error.address,
      port: error.port
    });
    return false;
  }
};

// Initialize database tables
const initializeDatabase = async () => {
  try {
    const fs = require('fs');
    const schemaPath = path.join(__dirname, 'backend', 'db', 'postgres-schema.sql');
    
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, 'utf8');
      
      // Execute schema in parts
      const statements = schema
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt && stmt.length > 10);
      
      console.log(`📝 Executing ${statements.length} PostgreSQL statements...`);
      
      for (const statement of statements) {
        try {
          await pool.query(statement);
        } catch (error) {
          if (!error.message.includes('already exists')) {
            console.log(`ℹ️ SQL statement issue (continuing): ${error.message}`);
          }
        }
      }
      
      console.log('✅ Database schema initialized successfully');
    }
  } catch (error) {
    console.log('ℹ️ Schema initialization skipped:', error.message);
  }
};

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from root directory (frontend)
app.use(express.static(path.join(__dirname)));

// Students API
app.get('/api/students', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM students ORDER BY created_at DESC');
    res.json({
      success: true,
      students: result.rows
    });
  } catch (error) {
    console.error('Students API error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get single student by ID
app.get('/api/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM students WHERE student_id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }
    
    res.json({
      success: true,
      student: result.rows[0]
    });
  } catch (error) {
    console.error('Student by ID API error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Regenerate QR codes for existing students
app.post('/api/students/regenerate-qr', async (req, res) => {
  try {
    const studentsResult = await pool.query('SELECT * FROM students');
    const students = studentsResult.rows;
    let updated = 0;
    
    for (const student of students) {
      const qrData = JSON.stringify({
        student_id: student.student_id,
        name: student.name,
        branch: student.branch,
        course: student.course,
        belt: student.belt_level || 'White'
      });
      const qrCodeDataUrl = await QRCode.toDataURL(qrData);
      
      await pool.query(
        'UPDATE students SET qr_code = $1 WHERE student_id = $2',
        [qrCodeDataUrl, student.student_id]
      );
      updated++;
    }
    
    res.json({
      success: true,
      message: `Successfully regenerated QR codes for ${updated} students`
    });
  } catch (error) {
    console.error('QR regeneration error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/students', async (req, res) => {
  try {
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
      student_id: studentId,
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
  } catch (error) {
    console.error('Add student error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Attendance API
app.get('/api/attendance', async (req, res) => {
  try {
    const { date } = req.query;
    let query = `
      SELECT a.*, s.name as student_name, s.course, s.branch 
      FROM attendance a 
      LEFT JOIN students s ON a.student_id = s.student_id 
      ORDER BY a.date DESC, a.marked_at DESC
    `;
    const result = await pool.query(query);
    
    res.json({
      success: true,
      attendance: result.rows
    });
  } catch (error) {
    console.error('Attendance API error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/attendance', async (req, res) => {
  try {
    const { student_id, date, status } = req.body;

    if (!student_id || !date) {
      return res.status(400).json({
        success: false,
        error: 'Student ID and date are required'
      });
    }

    const result = await pool.query(
      'INSERT INTO attendance (student_id, date, status) VALUES ($1, $2, $3) ON CONFLICT (student_id, date) DO UPDATE SET status = $3, marked_at = CURRENT_TIMESTAMP RETURNING id',
      [student_id, date, status || 'Present']
    );

    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      id: result.rows[0]?.id
    });
  } catch (error) {
    console.error('Attendance post error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/attendance/summary', async (req, res) => {
  try {
    const { date, course, branch } = req.query;
    const selectedDate = date || new Date().toISOString().split('T')[0];
    
    console.log('📊 Summary request:', { date: selectedDate, course, branch });
    
    // Simple queries first
    let studentQuery = 'SELECT COUNT(*) as total_students FROM students';
    let attendanceQuery = 'SELECT COUNT(*) as total_present FROM attendance WHERE date = $1 AND status = $2';
    let absenteesQuery = `
      SELECT s.name, s.course, s.branch 
      FROM students s 
      LEFT JOIN attendance a ON s.student_id = a.student_id AND a.date = $1 
      WHERE a.student_id IS NULL OR a.status != 'Present'
    `;
    
    const params = [selectedDate];
    
    // Add filters if specified
    if (course) {
      studentQuery += ' WHERE course = $2';
      attendanceQuery += ' AND student_id IN (SELECT student_id FROM students WHERE course = $3)';
      absenteesQuery += ' AND s.course = $2';
      params.push(course);
    }
    
    if (branch) {
      if (course) {
        studentQuery += ' AND branch = $3';
        attendanceQuery += ' AND student_id IN (SELECT student_id FROM students WHERE course = $3 AND branch = $4)';
        absenteesQuery += ' AND s.branch = $3';
        params.push(branch);
      } else {
        studentQuery += ' WHERE branch = $2';
        attendanceQuery += ' AND student_id IN (SELECT student_id FROM students WHERE branch = $3)';
        absenteesQuery += ' AND s.branch = $2';
        params.push(branch);
      }
    }
    
    console.log('📊 Executing queries with params:', params);
    
    const [totalStudentsResult, presentResult, absenteesResult] = await Promise.all([
      pool.query(studentQuery, course || branch ? params.slice(1) : []),
      pool.query(attendanceQuery, course || branch ? [...params, 'Present'] : [selectedDate, 'Present']),
      pool.query(absenteesQuery, params)
    ]);
    
    const totalStudents = parseInt(totalStudentsResult.rows[0].total_students) || 0;
    const presentCount = parseInt(presentResult.rows[0].total_present) || 0;
    const absentCount = totalStudents - presentCount;
    const absentees = absenteesResult.rows;
    
    console.log('📊 Summary results:', { totalStudents, presentCount, absentCount, absenteesCount: absentees.length });
    
    res.json({
      success: true,
      summary: {
        date: selectedDate,
        total: totalStudents,
        present: presentCount,
        absent: absentCount,
        absentees: absentees
      }
    });
  } catch (error) {
    console.error('Attendance summary error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Fees API
app.get('/api/fees', async (req, res) => {
  try {
    const { unpaid } = req.query;
    let query = `
      SELECT f.*, s.name as student_name, s.course, s.branch 
      FROM fees f 
      LEFT JOIN students s ON f.student_id = s.student_id 
    `;
    
    if (unpaid === 'true') {
      query += ' WHERE f.paid = false ';
    }
    
    query += ' ORDER BY f.due_date DESC';
    
    const result = await pool.query(query);
    
    res.json({
      success: true,
      fees: result.rows
    });
  } catch (error) {
    console.error('Fees API error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/fees', async (req, res) => {
  try {
    const { student_id, amount, due_date, month, year } = req.body;

    if (!student_id || !amount || !due_date) {
      return res.status(400).json({
        success: false,
        error: 'Student ID, amount, and due date are required'
      });
    }

    const result = await pool.query(
      'INSERT INTO fees (student_id, amount, due_date, month, year) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (student_id, month, year) DO NOTHING RETURNING id',
      [student_id, amount, due_date, month, year]
    );

    res.status(201).json({
      success: true,
      message: 'Fee record added successfully',
      id: result.rows[0]?.id
    });
  } catch (error) {
    console.error('Fees post error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/fees/alerts', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT COUNT(*) as overdue_count FROM fees WHERE due_date < CURRENT_DATE AND paid = false'
    );
    
    res.json({
      success: true,
      alerts: {
        overdue_fees: parseInt(result.rows[0].overdue_count) || 0
      }
    });
  } catch (error) {
    console.error('Fee alerts error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/fees/generate-monthly', async (req, res) => {
  try {
    const { month, year, amount } = req.body;
    
    // Get all active students
    const students = await pool.query('SELECT student_id FROM students');
    
    let generated = 0;
    for (const student of students.rows) {
      try {
        const dueDate = new Date(year, month - 1, 15); // 15th of the month
        await pool.query(
          'INSERT INTO fees (student_id, amount, due_date, month, year) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (student_id, month, year) DO NOTHING',
          [student.student_id, amount, dueDate, month, year]
        );
        generated++;
      } catch (err) {
        console.log(`Fee already exists for student ${student.student_id}`);
      }
    }
    
    res.json({
      success: true,
      message: `Generated ${generated} fee records for ${month}/${year}`
    });
  } catch (error) {
    console.error('Generate monthly fees error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.put('/api/fees/:id/pay', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'UPDATE fees SET paid = true, paid_date = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Fee record not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Fee payment recorded successfully'
    });
  } catch (error) {
    console.error('Fee payment error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ 
      status: 'ok', 
      message: 'Karate Dojo Academy API is running with PostgreSQL',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'production',
      database: 'PostgreSQL (Neon)',
      db_time: result.rows[0].now
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error', 
      message: 'PostgreSQL database connection failed',
      error: error.message 
    });
  }
});

// Serve frontend files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Serve HTML pages
app.get('/pages/:folder/:page', (req, res) => {
  const { folder, page } = req.params;
  const filePath = path.join(__dirname, 'pages', folder, page);
  const fs = require('fs');
  
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('Page not found');
  }
});

// Serve any HTML file in pages directory
app.get('/pages/:page', (req, res) => {
  const { page } = req.params;
  const filePath = path.join(__dirname, 'pages', page);
  const fs = require('fs');
  
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('Page not found');
  }
});

const startServer = async () => {
  try {
    console.log('🔄 Starting Karate Dojo Academy server...');
    console.log('🌍 Environment: ' + (process.env.NODE_ENV || 'development'));
    
    // Test database connection with detailed logging
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.warn('⚠️ Database connection failed, but continuing with server startup...');
      console.warn('📋 Note: API endpoints may not work until database connection is established');
    } else {
      // Initialize database schema if connection successful
      try {
        await initializeDatabase();
        console.log('✅ Database schema verified/initialized');
      } catch (initError) {
        console.warn('⚠️ Database initialization warning:', initError.message);
      }
    }
    
    // Start server
    app.listen(PORT, '0.0.0.0', () => {
      console.log('🎉 ========================================');
      console.log('🚀 Karate Dojo Academy Server Running!');
      console.log('🎉 ========================================');
      console.log(`🌐 Server URL: http://0.0.0.0:${PORT}`);
      console.log(`📱 For mobile access: Use your server's IP address`);
      console.log(`🗄️ Database: PostgreSQL (Neon) - ${dbConnected ? 'Connected ✅' : 'Disconnected ❌'}`);
      console.log(`📚 API endpoints available:`);
      console.log(`   - GET  /api/health`);
      console.log(`   - POST /api/students`);
      console.log(`   - GET  /api/students`);
      console.log(`   - POST /api/attendance`);
      console.log(`   - GET  /api/attendance`);
      console.log(`   - GET  /api/attendance/summary`);
      console.log(`   - POST /api/fees`);
      console.log(`   - GET  /api/fees`);
      console.log(`   - GET  /api/fees/alerts`);
      console.log(`   - POST /api/fees/generate-monthly`);
      console.log(`   - PUT  /api/fees/:id/pay`);
      console.log(`📁 Static files served from: ${__dirname}`);
      console.log('🎉 ========================================');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Received SIGINT, shutting down gracefully...');
  process.exit(0);
});

startServer();