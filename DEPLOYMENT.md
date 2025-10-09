# Deployment Guide

## Production Deployment

The application is now configured for production deployment on Replit or any Node.js hosting platform.

### Key Changes Made

1. **Production Server**: Created `production-server.js` that serves both frontend and backend
2. **Package.json**: Added proper start scripts
3. **API URLs**: Updated all frontend files to use relative API URLs
4. **Replit Config**: Updated `.replit` file for proper deployment

### Deployment Steps

1. **Replit Deployment** (Recommended):
   - Push your code to GitHub
   - Import the repository to Replit
   - The deployment will automatically run:
     ```bash
     npm run build:css
     node production-server.js
     ```

2. **Manual Deployment**:
   ```bash
   npm install
   npm run build:css
   npm start
   ```

### Environment Variables

The following environment variables are required:

```
MYSQL_PASSWORD=your_mysql_password
BACKEND_PORT=3000
```

### Database Setup

The application will automatically:
- Create the MySQL database named "karate"
- Set up all required tables (students, attendance, fees)
- Create necessary indexes

### API Endpoints

Once deployed, your API will be available at:
- `GET /api/health` - Health check
- `GET /api/students` - Get all students
- `POST /api/students` - Add new student
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance` - Mark attendance
- `GET /api/fees` - Get fee records
- `POST /api/fees` - Add fee payment

### Frontend Pages

- `/` - Main landing page
- `/pages/admin/dashboard.html` - Admin dashboard
- `/pages/admin/students.html` - Student management
- `/pages/admin/attendance-scan.html` - Attendance scanning
- `/pages/admin/fees.html` - Fee management

### Troubleshooting

1. **404 Errors**: Ensure the production server is running and API URLs are relative
2. **Database Connection**: Check MySQL credentials in environment variables
3. **Static Files**: Ensure all CSS and JS files are properly built

### Development vs Production

- **Development**: Uses `http://localhost:3000/api` for API calls
- **Production**: Uses `window.location.origin + '/api'` for API calls

This ensures the application works both locally and when deployed to any domain.