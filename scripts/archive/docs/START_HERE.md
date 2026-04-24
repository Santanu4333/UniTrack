# Getting Started - University Attendance System

Your application is now running at: http://10.10.7.121:3000

## Next Steps to Complete Setup

### 1. Set Up the Admin User

Since you don't have the Supabase Service Role Key, follow these manual steps:

1. Open your web browser and go to: https://app.supabase.com/
2. Log in to your Supabase account
3. Select your project

### 2. Create the Admin User in Supabase

1. In the left sidebar, click on "Authentication"
2. Click on "Users"
3. Click "Add user"
4. Enter the following details:
   - Email: `admin@university.edu`
   - Password: `AdminPass123!`
   - Name: `Admin User`
5. Click "Save"

### 3. Add User to Users Table

1. In the left sidebar, click on "Table Editor"
2. Select the `users` table
3. Click "Insert row"
4. Fill in the details:
   - id: (copy the user ID from the Authentication/Users section)
   - email: `admin@university.edu`
   - name: `Admin User`
   - role: `admin`
5. Click "Save"

### 4. Test the Setup

1. Visit your application at http://10.10.7.121:3000
2. Go to the login page
3. Enter the credentials:
   - Email: `admin@university.edu`
   - Password: `AdminPass123!`
4. You should be redirected to the admin dashboard

### 5. For Production Use

After logging in for the first time:
1. Change the default admin password for security
2. Create accounts for teachers and students as needed

## Need Help?

If you need more detailed instructions, see:
- `manual-admin-setup.md` - Complete manual setup guide
- `SETUP_COMPLETE.md` - Summary of all enhancements made to the system

Enjoy your University Attendance Management System!