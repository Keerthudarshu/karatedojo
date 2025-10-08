const express = require('express');
const router = express.Router();
const { query } = require('../db/database');

router.post('/', async (req, res) => {
  try {
    const { student_id, amount, due_date, month, year } = req.body;
    
    const result = await query(
      `INSERT INTO fees (student_id, amount, due_date, month, year)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (student_id, month, year) DO UPDATE
       SET amount = $2, due_date = $3
       RETURNING *`,
      [student_id, amount, due_date, month, year]
    );
    
    res.status(201).json({ 
      success: true, 
      message: 'Fee record created successfully', 
      fee: result.rows[0] 
    });
  } catch (error) {
    console.error('Error creating fee:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id/pay', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(
      `UPDATE fees SET paid = true, paid_date = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );
    
    res.json({ 
      success: true, 
      message: 'Fee marked as paid', 
      fee: result.rows[0] 
    });
  } catch (error) {
    console.error('Error updating fee:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { student_id, unpaid } = req.query;
    
    let sql = `SELECT f.*, s.name, s.course FROM fees f
               JOIN students s ON f.student_id = s.student_id`;
    let params = [];
    const conditions = [];
    
    if (student_id) {
      conditions.push(`f.student_id = $${params.length + 1}`);
      params.push(student_id);
    }
    
    if (unpaid === 'true') {
      conditions.push('f.paid = false');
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
    const today = new Date().toISOString().split('T')[0];
    
    const result = await query(
      `SELECT f.*, s.name, s.email, s.phone, s.course FROM fees f
       JOIN students s ON f.student_id = s.student_id
       WHERE f.paid = false AND f.due_date < $1
       ORDER BY f.due_date ASC`,
      [today]
    );
    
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
        await query(
          `INSERT INTO fees (student_id, amount, due_date, month, year)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (student_id, month, year) DO NOTHING`,
          [student.student_id, amount, due_date, month, year]
        );
        created++;
      } catch (err) {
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
