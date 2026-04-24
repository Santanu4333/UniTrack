# University Attendance Management System - Usage Instructions

## Database Setup

Before using the system, you need to set up the database tables in your Supabase project.

### Option 1: Manual Setup

1. In your Supabase project dashboard, go to the SQL Editor
2. Copy the contents of `DATABASE_SCHEMA.sql` from this project
3. Paste it into the SQL Editor
4. Click "Run" to execute the script

### Option 2: Automated Setup

You can also use the provided setup script:

```bash
node setup-database.js
```

### Option 3: Detailed Instructions

Follow the detailed instructions in `DATABASE_SETUP.md`.

## Creating an Admin User

To create an admin user for the system, you can run the provided script:

```bash
node create-admin-user.js
```

This will create an admin user with the following credentials:
- Email: admin@university.edu
- Password: AdminPass123!

## Logging In

### Admin Login
1. Go to http://10.10.7.121:3000
2. Enter the admin credentials:
   - Email: admin@university.edu
   - Password: AdminPass123!
3. Click "Sign in"

### Accessing the System
1. Navigate directly to the dashboard pages based on your role:
   - Admin Dashboard: http://10.10.7.121:3000/admin/dashboard
   - Teacher Dashboard: http://10.10.7.121:3000/teacher/dashboard
   - Student Dashboard: http://10.10.7.121:3000/student/dashboard

## Using the System

### As an Admin
After logging in as an admin, you will have access to:
- Admin Dashboard at http://10.10.7.121:3000/admin/dashboard
- User management
- Academic structure management
- Attendance records viewing
- System metrics

### As a Teacher
After registering and logging in as a teacher, you will have access to:
- Teacher Dashboard at http://10.10.7.121:3000/teacher/dashboard
- QR Code Generator at http://10.10.7.121:3000/teacher/qr-generator
- Attendance Reports at http://10.10.7.121:3000/teacher/reports

To generate a QR code for attendance:
1. Navigate to the QR Code Generator
2. Select a subject and section
3. Click "Generate QR Code"
4. Share the QR code with students during class

### As a Student
After registering and logging in as a student, you will have access to:
- Student Dashboard at http://10.10.7.121:3000/student/dashboard
- Attendance marking at http://10.10.7.121:3000/student/attendance

To mark attendance:
1. Navigate to the Attendance page
2. Click "Start Scanning"
3. Point your camera at the teacher's QR code
4. Wait for confirmation that attendance has been marked

## System Features

### Student Registration Fields
When registering as a student, you'll need to provide:
- Full Name
- Email address
- Password
- Enrollment ID
- Semester
- Section

### Student Dashboard
The student dashboard displays:
- Student information (Enrollment ID, Semester, Section)
- Overall attendance percentage
- Subject-wise attendance breakdown
- Quick access to mark attendance and view routine

### Student Attendance Page
The attendance page shows:
- Student information (Enrollment ID, Semester, Section)
- QR code scanning interface
- Recent attendance records

## Troubleshooting

### Common Issues

1. **Cannot reach the website**
   - Make sure the development server is running (`npm run dev`)
   - Check that no other process is using port 3000
   - Try accessing http://10.10.7.121:3000 in your browser

2. **Access issues**
   - Navigate directly to the dashboard pages based on your role:
     - Admin Dashboard: http://10.10.7.121:3000/admin/dashboard
     - Teacher Dashboard: http://10.10.7.121:3000/teacher/dashboard
     - Student Dashboard: http://10.10.7.121:3000/student/dashboard
   - Check that your Supabase credentials are correctly set in `.env.local`

4. **Database errors**
   - Make sure you've set up all the required database tables
   - Check that Row Level Security (RLS) is enabled on all tables
   - Verify that the authentication policies are correctly configured

### Need Help?

If you encounter any issues not covered in this guide:
1. Check the browser console for error messages
2. Check the terminal where the development server is running for errors
3. Verify your Supabase credentials in `.env.local`
4. Make sure all required environment variables are set
5. Ensure all database tables are properly created and configured