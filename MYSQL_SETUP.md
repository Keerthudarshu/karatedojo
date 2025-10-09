# MySQL Setup Instructions for Karate Dojo Application

## Option 1: Install MySQL Server (Recommended)

### Download and Install MySQL
1. Go to https://dev.mysql.com/downloads/mysql/
2. Download MySQL Community Server for Windows
3. Run the installer and follow these steps:
   - Choose "Server only" or "Developer Default" setup type
   - Set root password (or leave empty for no password)
   - Configure MySQL as a Windows Service
   - Complete the installation

### Alternative: Install via Chocolatey (if you have Chocolatey installed)
```powershell
choco install mysql
```

### Alternative: Install via Winget
```powershell
winget install Oracle.MySQL
```

## Option 2: Use XAMPP (Easier for development)

### Install XAMPP
1. Download XAMPP from https://www.apachefriends.org/
2. Install XAMPP (includes MySQL, Apache, PHP)
3. Start XAMPP Control Panel
4. Start MySQL service in XAMPP

### Configure MySQL in XAMPP
- Default MySQL credentials in XAMPP:
  - Host: localhost
  - Port: 3306
  - Username: root
  - Password: (empty/blank)

## After Installing MySQL

### 1. Update .env file
Update the `.env` file in your project root with your MySQL credentials:

```env
# MySQL Configuration
MYSQL_PASSWORD=your_mysql_password_here
BACKEND_PORT=3000
```

If you're using XAMPP or have no MySQL password, leave MYSQL_PASSWORD empty:
```env
MYSQL_PASSWORD=
```

### 2. Test MySQL Connection
You can test if MySQL is working by opening Command Prompt and running:
```cmd
mysql -u root -p
```

### 3. Start the Application
Once MySQL is installed and running, you can start the application:
```cmd
cd backend
node server.js
```

## Troubleshooting

### If you get "Access denied" errors:
1. Make sure MySQL service is running
2. Check your username/password in the .env file
3. Try connecting without a password first (common in development setups)

### If MySQL command is not found:
1. Add MySQL to your PATH environment variable
2. Or use the full path to mysql.exe (usually in C:\Program Files\MySQL\MySQL Server X.X\bin\)

### Current Application Configuration
The application is configured to:
- Connect to localhost:3306
- Use database name: "karate"
- Username: root
- Password: from MYSQL_PASSWORD environment variable (can be empty)
- Automatically create the database if it doesn't exist