# Vercel Deployment Guide

## Prerequisites

1. **MySQL Database**: You need a MySQL database. You can use:
   - [PlanetScale](https://planetscale.com/) (Recommended - Free tier available)
   - [Railway](https://railway.app/)
   - [Supabase](https://supabase.com/)
   - Any MySQL hosting service

## Deployment Steps

### 1. Set Up Database

**Option A: PlanetScale (Recommended)**
1. Go to [PlanetScale](https://planetscale.com/)
2. Create a free account
3. Create a new database named "karate"
4. Get your connection details (host, username, password)

**Option B: Railway**
1. Go to [Railway](https://railway.app/)
2. Create a MySQL database
3. Get your connection details

### 2. Configure Environment Variables in Vercel

1. Go to your Vercel dashboard
2. Select your project (karatedojo)
3. Go to Settings → Environment Variables
4. Add these variables:

```
MYSQL_HOST=your-database-host
MYSQL_USER=your-database-user
MYSQL_PASSWORD=your-database-password
MYSQL_DATABASE=karate
NODE_ENV=production
```

### 3. Database Schema Setup

Run this SQL script in your database to create the required tables:

```sql
CREATE DATABASE IF NOT EXISTS karate;
USE karate;

CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    age INT,
    belt_level VARCHAR(50) DEFAULT 'White',
    branch VARCHAR(100) NOT NULL,
    course VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    qr_code TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    time TIME,
    status ENUM('present', 'absent', 'late') DEFAULT 'present',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    due_date DATE NOT NULL,
    payment_date DATE,
    status ENUM('pending', 'paid', 'overdue') DEFAULT 'pending',
    payment_method VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);
```

### 4. Deploy to Vercel

1. Push your code to GitHub:
   ```bash
   git add .
   git commit -m "Configure for Vercel deployment"
   git push
   ```

2. In Vercel:
   - Your project should automatically redeploy
   - Check the deployment logs for any errors

### 5. Test Your Deployment

Once deployed, test these URLs:

- **Homepage**: `https://yourproject.vercel.app/`
- **Health Check**: `https://yourproject.vercel.app/api/health`
- **Admin Students**: `https://yourproject.vercel.app/pages/admin/students.html`

## File Structure for Vercel

```
karatedojo/
├── api/                     # Vercel serverless functions
│   ├── health.js           # Health check endpoint
│   ├── students.js         # Student management API
│   ├── attendance.js       # Attendance API
│   └── fees.js            # Fees API
├── pages/                  # Static HTML pages
├── css/                    # Stylesheets
├── image/                  # Images
├── index.html             # Main homepage
├── vercel.json            # Vercel configuration
├── package.json           # Dependencies and scripts
└── .env.example          # Environment variables template
```

## API Endpoints

- `GET /api/health` - Check if API is working
- `GET /api/students` - Get all students
- `POST /api/students` - Add new student
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance` - Mark attendance
- `GET /api/fees` - Get fee records
- `POST /api/fees` - Add fee payment

## Troubleshooting

### Common Issues:

1. **404 Error on API calls**
   - Check environment variables are set in Vercel
   - Verify database connection details

2. **Database Connection Failed**
   - Ensure your MySQL database is accessible from external connections
   - Check if your database service allows connections from Vercel IPs

3. **Static Files Not Loading**
   - Ensure all paths in HTML files are relative (no leading slash for local files)
   - Check vercel.json routing configuration

### Environment Variables Required:

Make sure these are set in your Vercel project settings:

- `MYSQL_HOST`
- `MYSQL_USER` 
- `MYSQL_PASSWORD`
- `MYSQL_DATABASE`
- `NODE_ENV=production`

## Success Indicators

✅ Homepage loads at your Vercel URL
✅ `/api/health` returns success response
✅ Admin pages load correctly
✅ Can add students and view identity cards
✅ All API calls work without CORS errors