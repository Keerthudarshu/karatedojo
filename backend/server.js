const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { initializeDatabase } = require('./db/database');
const studentRoutes = require('./routes/studentRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const feeRoutes = require('./routes/feeRoutes');

const app = express();
const PORT = process.env.BACKEND_PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/fees', feeRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Academy API is running' });
});

const startServer = async () => {
  try {
    await initializeDatabase();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Academy API server running on http://0.0.0.0:${PORT}`);
      console.log(`📱 For mobile access, use your computer's IP address`);
      console.log(`📚 API endpoints:`);
      console.log(`   - GET  /api/health`);
      console.log(`   - POST /api/students`);
      console.log(`   - GET  /api/students`);
      console.log(`   - POST /api/attendance`);
      console.log(`   - GET  /api/attendance`);
      console.log(`   - POST /api/fees`);
      console.log(`   - GET  /api/fees`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
