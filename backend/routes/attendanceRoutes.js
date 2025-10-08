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
    const { date, student_id, course } = req.query;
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
    
    let sql = `SELECT a.*, s.name, s.course FROM attendance a
               JOIN students s ON a.student_id = s.student_id
               WHERE a.date = $1`;
    const params = [targetDate];
    
    if (course) {
      sql += ' AND s.course = $2';
      params.push(course);
    }
    
    sql += ' ORDER BY a.marked_at DESC';
    
    const result = await query(sql, params);
    
    res.json({ success: true, attendance: result.rows, date: targetDate });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/summary', async (req, res) => {
  try {
    const { date, course } = req.query;
    const today = new Date().toISOString().split('T')[0];
    const targetDate = date || today;
    
    let totalStudentsQuery = 'SELECT COUNT(*) as count FROM students';
    let presentQuery = `SELECT COUNT(*) as count FROM attendance a 
                        JOIN students s ON a.student_id = s.student_id 
                        WHERE a.date = $1`;
    let absenteesQuery = `SELECT s.* FROM students s
                          WHERE s.student_id NOT IN (
                            SELECT student_id FROM attendance WHERE date = $1
                          )`;
    let params = [targetDate];
    
    if (course) {
      totalStudentsQuery += ' WHERE course = $1';
      presentQuery += ' AND s.course = $2';
      absenteesQuery += ' AND s.course = $2';
      params.push(course);
    }
    
    const totalStudents = await query(
      totalStudentsQuery, 
      course ? [course] : []
    );
    const presentStudents = await query(presentQuery, params);
    
    const total = parseInt(totalStudents.rows[0].count);
    const present = parseInt(presentStudents.rows[0].count);
    const absent = total - present;
    
    const absentees = await query(absenteesQuery + ' ORDER BY s.name', params);
    
    res.json({
      success: true,
      summary: {
        total,
        present,
        absent,
        date: targetDate,
        course: course || 'All',
        absentees: absentees.rows
      }
    });
  } catch (error) {
    console.error('Error fetching attendance summary:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
