const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { initializeDatabase } = require('./backend/db/database');
const studentRoutes = require('./backend/routes/studentRoutes');
const attendanceRoutes = require('./backend/routes/attendanceRoutes');
const feeRoutes = require('./backend/routes/feeRoutes');

const app = express();
const PORT = process.env.PORT || process.env.BACKEND_PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from root directory (frontend)
app.use(express.static(path.join(__dirname)));

// Serve uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'backend', 'uploads')));

// API Routes
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/fees', feeRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Karate Dojo Academy API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'production'
  });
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
    
    // Initialize database
    await initializeDatabase();
    console.log('✅ Database initialized successfully');
    
    // Start server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Karate Dojo Academy server running on http://0.0.0.0:${PORT}`);
      console.log(`📱 For mobile access, use your computer's IP address`);
      console.log(`🌐 Frontend available at: http://0.0.0.0:${PORT}`);
      console.log(`📚 API endpoints available at:`);
      console.log(`   - GET  /api/health`);
      console.log(`   - POST /api/students`);
      console.log(`   - GET  /api/students`);
      console.log(`   - POST /api/attendance`);
      console.log(`   - GET  /api/attendance`);
      console.log(`   - POST /api/fees`);
      console.log(`   - GET  /api/fees`);
      console.log(`📁 Static files served from: ${__dirname}`);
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