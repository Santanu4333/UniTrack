# Admin User Setup Summary

This document explains how to set up the admin user for the University Attendance Management System.

## Current Status

The system has been enhanced with:
1. Improved admin dashboard with additional features
2. Enhanced teacher and student dashboards
3. Better navigation and role-specific UI elements
4. Scripts to help with admin user creation

## Admin User Setup Options

### Option 1: Manual Setup (Recommended)
Follow the instructions in `manual-admin-setup.md` to create the admin user through the Supabase dashboard.

### Option 2: Programmatic Setup
If you have the Supabase Service Role Key:
1. Add it to your `.env.local` file:
   ```
   SUPABASE_SERVICE_ROLE_KEY=your_actual_service_role_key_here
   ```
2. Run the setup script:
   ```
   node create-admin-user.js
   ```

## Default Admin Credentials

- Email: `admin@university.edu`
- Password: `AdminPass123!`

**Important**: Change the default password after first login for security.

## Troubleshooting

If you see "Email not confirmed" error:
1. Check your email inbox for a confirmation email from Supabase
2. Click the confirmation link in the email
3. Alternatively, manually confirm the email through the Supabase dashboard:
   - Go to Authentication > Users
   - Find the admin user
   - Click on the user and set email as confirmed

## For Teachers and Students

Teachers and students can register themselves through the application:
1. Visit http://10.10.7.121:3000/register
2. Select their role (Teacher or Student)
3. Fill in the required information
4. Confirm their email address

Admins can also create accounts for teachers and students through the admin dashboard.