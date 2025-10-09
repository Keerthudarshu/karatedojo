const express = require('express');
const router = express.Router();
const multer = require('multer');
const QRCode = require('qrcode');
const path = require('path');
const { query } = require('../db/database');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'student-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

const generateStudentId = async (branch) => {
  const branchPrefixes = {
    'rama_murthinagar': 'ramamurthy',
    'kasthurinagar': 'kasturi',
    'banasvadi': 'banasvadi'
  };
  
  const prefix = branchPrefixes[branch] || branch.toLowerCase().replace(/\s+/g, '');
  
  const result = await query(
    `SELECT student_id FROM students WHERE student_id LIKE ? ORDER BY student_id DESC LIMIT 1`,
    [`${prefix}-%`]
  );
  
  let nextNumber = 1;
  if (result.rows.length > 0) {
    const lastId = result.rows[0].student_id;
    const lastNumber = parseInt(lastId.split('-')[1]);
    nextNumber = lastNumber + 1;
  }
  
  return `${prefix}-${String(nextNumber).padStart(3, '0')}`;
};

router.post('/', upload.single('photo'), async (req, res) => {
  try {
    let { name, email, phone, branch, course, age, belt_level } = req.body;
    
    // Convert undefined values to null
    name = name || null;
    email = email || null;
    phone = phone || null;
    branch = branch || null;
    course = course || null;
    age = age ? parseInt(age) : null;
    belt_level = belt_level || null;
    
    // Validate required fields
    if (!name || !branch || !course) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name, branch, and course are required fields' 
      });
    }
    
    const student_id = await generateStudentId(branch);
    
    const qrData = JSON.stringify({ student_id, name, branch, course });
    const qrCodeDataUrl = await QRCode.toDataURL(qrData);
    
    const photo_url = req.file ? `/uploads/${req.file.filename}` : null;
    
    const result = await query(
      `INSERT INTO students (student_id, name, email, phone, branch, course, age, belt_level, photo_url, qr_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [student_id, name, email, phone, branch, course, age, belt_level, photo_url, qrCodeDataUrl]
    );
    
    const newStudent = {
      id: result.insertId,
      student_id, name, email, phone, branch, course, age, belt_level, photo_url, qr_code: qrCodeDataUrl
    };
    
    res.status(201).json({ 
      success: true, 
      message: 'Student registered successfully', 
      student: newStudent 
    });
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { course, branch } = req.query;
    let sql = 'SELECT * FROM students';
    let params = [];
    const conditions = [];
    
    if (course) {
      conditions.push(`course = ?`);
      params.push(course);
    }
    
    if (branch) {
      conditions.push(`branch = ?`);
      params.push(branch);
    }
    
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    
    sql += ' ORDER BY created_at DESC';
    
    const result = await query(sql, params);
    res.json({ success: true, students: result.rows });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;
    const result = await query('SELECT * FROM students WHERE student_id = ?', [student_id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    res.json({ success: true, student: result.rows[0] });
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;
    await query('DELETE FROM students WHERE student_id = ?', [student_id]);
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
