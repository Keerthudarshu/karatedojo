const express = require('express');
const router = express.Router();
const { query } = require('../db/database');

router.post('/', async (req, res) => {
  try {
    const { student_id, date, status } = req.body;
    const attendanceDate = date || new Date().toISOString().split('T')[0];
    
    const existing = await query(
      'SELECT * FROM attendance WHERE student_id = $1 AND date = $2',
      [student_id, attendanceDate]
    );
    
    if (existing.rows.length > 0) {
      return res.json({ 
        success: true, 
        message: 'Attendance already marked for this student today',
        attendance: existing.rows[0]
      });
    }
    
    const result = await query(
      `INSERT INTO attendance (student_id, date, status)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [student_id, attendanceDate, status || 'Present']
    );
    
    res.status(201).json({ 
      success: true, 
      message: 'Attendance marked successfully', 
      attendance: result.rows[0] 
    });
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { date, student_id } = req.query;
    const today = new Date().toISOString().split('T')[0];
    const targetDate = date || today;
    
    if (student_id) {
      const result = await query(
        `SELECT a.*, s.name, s.course FROM attendance a
         JOIN students s ON a.student_id = s.student_id
         WHERE a.student_id = $1 ORDER BY a.date DESC`,
        [student_id]
      );
      return res.json({ success: true, attendance: result.rows });
    }
    
    const result = await query(
      `SELECT a.*, s.name, s.course FROM attendance a
       JOIN students s ON a.student_id = s.student_id
       WHERE a.date = $1
       ORDER BY a.marked_at DESC`,
      [targetDate]
    );
    
    res.json({ success: true, attendance: result.rows, date: targetDate });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/summary', async (req, res) => {
  try {
    const { date } = req.query;
    const today = new Date().toISOString().split('T')[0];
    const targetDate = date || today;
    
    const totalStudents = await query('SELECT COUNT(*) as count FROM students');
    const presentStudents = await query(
      'SELECT COUNT(*) as count FROM attendance WHERE date = $1',
      [targetDate]
    );
    
    const total = parseInt(totalStudents.rows[0].count);
    const present = parseInt(presentStudents.rows[0].count);
    const absent = total - present;
    
    const absentees = await query(
      `SELECT s.* FROM students s
       WHERE s.student_id NOT IN (
         SELECT student_id FROM attendance WHERE date = $1
       )
       ORDER BY s.name`,
      [targetDate]
    );
    
    res.json({
      success: true,
      summary: {
        total,
        present,
        absent,
        date: targetDate,
        absentees: absentees.rows
      }
    });
  } catch (error) {
    console.error('Error fetching attendance summary:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
