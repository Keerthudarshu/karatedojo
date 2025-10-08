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

router.post('/', upload.single('photo'), async (req, res) => {
  try {
    const { student_id, name, email, phone, course, age, belt_level } = req.body;
    
    const qrData = JSON.stringify({ student_id, name, course });
    const qrCodeDataUrl = await QRCode.toDataURL(qrData);
    
    const photo_url = req.file ? `/uploads/${req.file.filename}` : null;
    
    const result = await query(
      `INSERT INTO students (student_id, name, email, phone, course, age, belt_level, photo_url, qr_code)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [student_id, name, email, phone, course, age, belt_level, photo_url, qrCodeDataUrl]
    );
    
    res.status(201).json({ 
      success: true, 
      message: 'Student registered successfully', 
      student: result.rows[0] 
    });
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { course } = req.query;
    let sql = 'SELECT * FROM students ORDER BY created_at DESC';
    let params = [];
    
    if (course) {
      sql = 'SELECT * FROM students WHERE course = $1 ORDER BY created_at DESC';
      params = [course];
    }
    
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
    const result = await query('SELECT * FROM students WHERE student_id = $1', [student_id]);
    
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
    await query('DELETE FROM students WHERE student_id = $1', [student_id]);
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
