# Testing Guide

## How to Test the Application

### 1. Start the Development Server

```bash
npm run dev
```

Visit `http://10.10.7.121:3000` in your browser.

### 2. Test User Registration

1. Click on "Register" in the navigation bar
2. Fill in the registration form:
   - Enter a name
   - Enter a valid email address
   - Create a password (at least 6 characters)
   - Select a role (Student or Teacher)
3. Click "Register"
4. You should see a success message

### 3. Test User Login

1. Click on "Login" in the navigation bar
2. Enter your registered email and password
3. Click "Sign in"
4. You should be redirected to the dashboard based on your role

### 4. Test Role-Based Dashboards

#### Admin Dashboard
- Navigate to `/admin/dashboard`
- You should see cards for:
  - Manage Users
  - Academic Structure
  - Attendance Records
  - System Metrics

#### Teacher Dashboard
- Navigate to `/teacher/dashboard`
- You should see cards for:
  - QR Code Generator
  - Attendance Reports
  - My Routine
- You should also see a table with recent attendance records

#### Student Dashboard
- Navigate to `/student/dashboard`
- You should see:
  - Overall attendance percentage
  - Cards for Mark Attendance and My Routine
  - A table with subject-wise attendance records

### 5. Test QR Code Generation (Teacher)

1. Navigate to `/teacher/qr-generator`
2. Select a subject and section
3. Click "Generate QR Code"
4. You should see a QR code appear with a countdown timer

### 6. Test Attendance Marking (Student)

1. Navigate to `/student/attendance`
2. Click "Start Scanning"
3. After a few seconds, you should see a success message
4. The recent attendance table should update

### 7. Test Navigation and Role Protection

1. Try to access `/admin/dashboard` as a student or teacher
2. You should be redirected to the home page
3. Try to access `/teacher/dashboard` as a student
4. You should be redirected to the home page
5. Try to access `/student/dashboard` as a teacher
6. You should be redirected to the home page

### 8. Test Logout

1. Click the "Sign Out" button in the navigation bar
2. You should be redirected to the home page
3. The navigation should update to show "Login" and "Register" options

## Troubleshooting

### Common Issues

1. **Middleware Errors**: If you see errors related to middleware, make sure you've installed `@supabase/ssr` and updated the middleware file correctly.

2. **Environment Variables**: If authentication isn't working, check that you have set up your `.env.local` file with the correct Supabase credentials.

3. **Port Conflicts**: If the development server fails to start due to port conflicts, kill the conflicting process or change the port in the Next.js configuration.

4. **TypeScript Errors**: If you see TypeScript errors, make sure all dependencies are installed and restart the development server.

### How to Report Issues

If you encounter any issues during testing:

1. Note the exact error message
2. Record the steps you took to reproduce the issue
3. Check the browser console and terminal for additional error information
4. Create an issue in the project repository with this information