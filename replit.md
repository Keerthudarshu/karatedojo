# Karate Dojo Pro - Academy Management System

## Overview
A full-stack academy management system with automated QR code-based attendance tracking, student management, and fee tracking. Built with PostgreSQL database, Express.js backend API, and responsive frontend.

## Project Type
Full-stack web application (Frontend + Backend + Database)

## Tech Stack
- **Frontend**: HTML5, Tailwind CSS, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL (Neon)
- **Additional**: QR Code generation, html5-qrcode scanner, Multer for file uploads

## Project Structure
```
├── index.html           # Main landing page
├── pages/
│   ├── admin/           # Admin dashboard pages
│   │   ├── dashboard.html      # Main dashboard with stats
│   │   ├── students.html       # Student management
│   │   ├── attendance-scan.html # QR attendance scanner
│   │   └── fees.html           # Fee management
│   ├── homepage.html
│   ├── about.html
│   ├── programs.html
│   ├── gallery.html
│   ├── membership.html
│   └── contact.html
├── backend/
│   ├── server.js        # Express server
│   ├── db/
│   │   ├── database.js  # PostgreSQL connection
│   │   └── schema.sql   # Database schema
│   ├── routes/
│   │   ├── studentRoutes.js    # Student API endpoints
│   │   ├── attendanceRoutes.js # Attendance API endpoints
│   │   └── feeRoutes.js        # Fee API endpoints
│   └── uploads/         # Student photos
├── css/
│   ├── tailwind.css     # Tailwind source file
│   └── main.css         # Compiled CSS (generated)
├── image/               # Image assets
└── tailwind.config.js   # Tailwind configuration
```

## Database Schema
- **students**: student_id (auto-generated), name, email, phone, branch, course, age, belt_level, photo_url, qr_code
- **attendance**: student_id, date, status, marked_at (unique per student per day)
- **fees**: student_id, amount, due_date, month, year, paid, paid_date

## Branch System
Students are assigned to one of three branches:
- **Rama Murthinagar** - IDs: ramamurthy-001, ramamurthy-002, etc.
- **Kasthurinagar** - IDs: kasturi-001, kasturi-002, etc.
- **Banasvadi** - IDs: banasvadi-001, banasvadi-002, etc.

Student IDs are auto-generated based on selected branch.

## Development Setup

### Running Locally
Two workflows run simultaneously:
- **Server** (port 5000): `npx http-server . -p 5000 -a 0.0.0.0 --cors`
- **Backend** (port 3000): `node backend/server.js`

### API Endpoints
```
GET  /api/health
POST /api/students (with file upload)
GET  /api/students?course=Karate&branch=banasvadi
GET  /api/students/:student_id
POST /api/attendance
GET  /api/attendance?date=2025-10-08&course=Yoga
GET  /api/attendance/summary?date=2025-10-08&course=Karate
POST /api/fees
POST /api/fees/generate-monthly
PUT  /api/fees/:id/pay
GET  /api/fees?unpaid=true
GET  /api/fees/alerts
```

## Key Features

### Student Management
- Auto-generated IDs based on branch
- QR code generation during registration
- Photo upload support
- Filter by branch and course
- Branch-specific student tracking

### QR Attendance System
- Camera-based QR scanning using html5-qrcode
- Automatic attendance marking
- Prevents duplicate entries per day
- Real-time attendance summary
- Lists absentees automatically

### Fee Management
- Bulk fee generation for all students
- Individual fee records
- Mark fees as paid
- Overdue alerts (red highlights)
- Monthly fee tracking

### Admin Dashboard
- Total students count
- Present/Absent daily summary
- Date and course filters
- Fee alerts for overdue payments
- Recent attendance records

## Recent Changes
- **Oct 8, 2025**: Converted to full-stack management system
  - Added PostgreSQL database with students, attendance, and fees tables
  - Implemented Express.js backend API
  - Created admin dashboard with QR attendance scanner
  - Added branch management system (3 branches)
  - Implemented auto-generated student IDs based on branch
  - Added fee management with bulk generation
  - Implemented date/course filtering on dashboard
  - Added student photo upload capability
  - Created QR code generation for each student

## Notes
- Frontend served on port 5000
- Backend API runs on port 3000 (localhost only)
- Student IDs format: {branch}-{number} (e.g., ramamurthy-001)
- QR codes contain: student_id, name, branch, course
- Attendance prevents duplicate marking for same day
- Generated CSS file is excluded from git via .gitignore
