const express = require('express');
const router = express.Router();
const { query } = require('../db/database');

router.post('/', async (req, res) => {
  try {
    const { student_id, amount, due_date, month, year } = req.body;
    
    // Check if fee already exists
    const existing = await query(
      'SELECT * FROM fees WHERE student_id = ? AND month = ? AND year = ?',
      [student_id, month, year]
    );
    
    if (existing.rows.length > 0) {
      // Update existing fee
      const result = await query(
        'UPDATE fees SET amount = ?, due_date = ? WHERE student_id = ? AND month = ? AND year = ?',
        [amount, due_date, student_id, month, year]
      );
      
      res.json({ 
        success: true, 
        message: 'Fee record updated successfully', 
        fee: { student_id, amount, due_date, month, year }
      });
    } else {
      // Create new fee
      const result = await query(
        `INSERT INTO fees (student_id, amount, due_date, month, year)
         VALUES (?, ?, ?, ?, ?)`,
        [student_id, amount, due_date, month, year]
      );
      
      res.status(201).json({ 
        success: true, 
        message: 'Fee record created successfully', 
        fee: { id: result.insertId, student_id, amount, due_date, month, year }
      });
    }
  } catch (error) {
    console.error('Error creating fee:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id/pay', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(
      `UPDATE fees SET paid = true, paid_date = NOW()
       WHERE id = ?`,
      [id]
    );
    
    res.json({ 
      success: true, 
      message: 'Fee marked as paid'
    });
  } catch (error) {
    console.error('Error updating fee:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { student_id, unpaid, course, branch } = req.query;
    
    let sql = `SELECT f.*, s.name, s.course, s.branch FROM fees f
               JOIN students s ON f.student_id = s.student_id`;
    let params = [];
    const conditions = [];
    
    if (student_id) {
      conditions.push(`f.student_id = ?`);
      params.push(student_id);
    }
    
    if (unpaid === 'true') {
      conditions.push('f.paid = false');
    }
    
    if (course) {
      conditions.push('s.course = ?');
      params.push(course);
    }
    
    if (branch) {
      conditions.push('s.branch = ?');
      params.push(branch);
    }
    
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    
    sql += ' ORDER BY f.due_date DESC';
    
    const result = await query(sql, params);
    res.json({ success: true, fees: result.rows });
  } catch (error) {
    console.error('Error fetching fees:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/alerts', async (req, res) => {
  try {
    const { course, branch } = req.query;
    const today = new Date().toISOString().split('T')[0];
    
    let sql = `SELECT f.*, s.name, s.email, s.phone, s.course, s.branch FROM fees f
               JOIN students s ON f.student_id = s.student_id
               WHERE f.paid = false AND f.due_date < ?`;
    let params = [today];
    
    if (course) {
      sql += ' AND s.course = ?';
      params.push(course);
    }
    
    if (branch) {
      sql += ' AND s.branch = ?';
      params.push(branch);
    }
    
    sql += ' ORDER BY f.due_date ASC';
    
    const result = await query(sql, params);
    
    res.json({ 
      success: true, 
      alerts: result.rows,
      count: result.rows.length 
    });
  } catch (error) {
    console.error('Error fetching fee alerts:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/generate-monthly', async (req, res) => {
  try {
    const { amount, month, year, due_date } = req.body;
    
    const students = await query('SELECT student_id FROM students');
    
    let created = 0;
    let skipped = 0;
    
    for (const student of students.rows) {
      try {
        // Check if fee already exists
        const existing = await query(
          'SELECT * FROM fees WHERE student_id = ? AND month = ? AND year = ?',
          [student.student_id, month, year]
        );
        
        if (existing.rows.length === 0) {
          await query(
            `INSERT INTO fees (student_id, amount, due_date, month, year)
             VALUES (?, ?, ?, ?, ?)`,
            [student.student_id, amount, due_date, month, year]
          );
          created++;
        } else {
          skipped++;
        }
      } catch (err) {
        console.error('Error creating fee for student:', student.student_id, err);
        skipped++;
      }
    }
    
    res.json({ 
      success: true, 
      message: `Monthly fees generated successfully`,
      created,
      skipped,
      total: students.rows.length
    });
  } catch (error) {
    console.error('Error generating monthly fees:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
