// Database initialization script for Neon PostgreSQL
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_TPlhKVYf4Zn2@ep-autumn-shape-ads4uiae-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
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

async function initializeDatabase() {
  try {
    console.log('🔄 Connecting to PostgreSQL database...');
    
    // Test connection
    const testResult = await pool.query('SELECT NOW()');
    console.log('✅ Database connection successful:', testResult.rows[0]);
    
    // Create students table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        student_id VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE,
        phone VARCHAR(20),
        branch VARCHAR(50) NOT NULL,
        course VARCHAR(50) NOT NULL,
        age INTEGER,
        belt_level VARCHAR(30),
        photo_url VARCHAR(255),
        qr_code TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Students table created/verified');
    
    // Create attendance table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS attendance (
        id SERIAL PRIMARY KEY,
        student_id VARCHAR(50),
        date DATE NOT NULL,
        status VARCHAR(20) DEFAULT 'Present',
        marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(student_id, date),
        FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Attendance table created/verified');
    
    // Create fees table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS fees (
        id SERIAL PRIMARY KEY,
        student_id VARCHAR(50),
        amount DECIMAL(10, 2) NOT NULL,
        due_date DATE NOT NULL,
        paid BOOLEAN DEFAULT FALSE,
        paid_date TIMESTAMP,
        month VARCHAR(20) NOT NULL,
        year INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(student_id, month, year),
        FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Fees table created/verified');
    
    // Create update trigger function
    await pool.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = CURRENT_TIMESTAMP;
          RETURN NEW;
      END;
      $$ language 'plpgsql'
    `);
    console.log('✅ Update trigger function created/verified');
    
    // Create trigger for students table
    await pool.query(`
      DROP TRIGGER IF EXISTS update_students_updated_at ON students;
      CREATE TRIGGER update_students_updated_at 
          BEFORE UPDATE ON students 
          FOR EACH ROW 
          EXECUTE FUNCTION update_updated_at_column()
    `);
    console.log('✅ Students update trigger created/verified');
    
    // Create indexes
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date)',
      'CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student_id)',
      'CREATE INDEX IF NOT EXISTS idx_fees_student ON fees(student_id)',
      'CREATE INDEX IF NOT EXISTS idx_fees_due_date ON fees(due_date)',
      'CREATE INDEX IF NOT EXISTS idx_students_course ON students(course)',
      'CREATE INDEX IF NOT EXISTS idx_students_branch ON students(branch)'
    ];
    
    for (const indexQuery of indexes) {
      await pool.query(indexQuery);
    }
    console.log('✅ All indexes created/verified');
    
    // Test inserting a sample student to verify everything works
    const testStudentId = 'test-' + Date.now();
    const testInsert = await pool.query(
      'INSERT INTO students (student_id, name, branch, course, age, belt_level) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      [testStudentId, 'Test Student', 'Main Branch', 'Karate Basics', 25, 'White']
    );
    console.log('✅ Test student inserted successfully:', testInsert.rows[0]);
    
    // Clean up test student
    await pool.query('DELETE FROM students WHERE student_id = $1', [testStudentId]);
    console.log('✅ Test student removed');
    
    console.log('🎉 Database initialization completed successfully!');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    console.error('Error details:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run the initialization
initializeDatabase();