# Manual Admin User Setup Guide

Since there are RLS (Row Level Security) policies in place that prevent direct database access, you'll need to manually set up the admin user through the Supabase dashboard.

## Steps to Create Admin User:

1. **Log in to Supabase Dashboard**
   - Go to https://app.supabase.com/
   - Log in with your Supabase account
   - Select your project

2. **Create Admin User via Auth**
   - In the left sidebar, click on "Authentication"
   - Click on "Users"
   - Click "Add user"
   - Enter the following details:
     - Email: `admin@university.edu`
     - Password: `AdminPass123!`
     - Name: `Admin User`
   - Click "Save"

3. **Add User to Users Table**
   - In the left sidebar, click on "Table Editor"
   - Select the `users` table
   - Click "Insert row"
   - Fill in the details:
     - id: (copy the user ID from the Authentication/Users section)
     - email: `admin@university.edu`
     - name: `Admin User`
     - role: `admin`
   - Click "Save"

4. **Test Login**
   - Visit your application at http://10.10.7.121:3000
   - Go to the login page
   - Enter the credentials:
     - Email: `admin@university.edu`
     - Password: `AdminPass123!`
   - You should be redirected to the admin dashboard

## For Teachers and Students:

Teachers and students will need to register themselves through the registration page:
- Teachers can register at http://10.10.7.121:3000/register and select "Teacher" role
- Students can register at http://10.10.7.121:3000/register and select "Student" role

Alternatively, as an admin, you can create accounts for teachers and students:
1. Go to the Admin Dashboard after logging in
2. Navigate to "Manage Users"
3. Use the user management interface to create new teacher/student accounts

## Security Note:
For production use, please change the default admin password after first login.