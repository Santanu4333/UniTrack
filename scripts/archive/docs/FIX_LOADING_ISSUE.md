# How to Fix the Loading Dashboard Issue

The dashboard is stuck loading because of Row Level Security (RLS) policies in your Supabase database. The system can't access the database because the admin user hasn't been properly created yet.

## Immediate Solution

To get the application working while you set up the admin user properly:

### Option 1: Quick Temporary Fix (Recommended)

1. **Temporarily disable RLS on the users table:**
   - Go to your Supabase dashboard: https://app.supabase.com/
   - Select your project
   - Go to "Table Editor" > "users" table
   - Click on the "Policies" tab
   - Disable all policies temporarily

2. **Refresh your browser** at http://10.10.7.121:3000

3. **Proceed with admin user setup** as described in manual-admin-setup.md

4. **Re-enable RLS policies** after setup is complete

### Option 2: Manual Admin User Creation (Permanent Fix)

Follow the complete manual setup process:

1. Open your web browser and go to: https://app.supabase.com/
2. Log in to your Supabase account
3. Select your project

#### Create the Admin User in Supabase:
1. In the left sidebar, click on "Authentication"
2. Click on "Users"
3. Click "Add user"
4. Enter the following details:
   - Email: `admin@university.edu`
   - Password: `AdminPass123!`
   - Name: `Admin User`
5. Click "Save"

#### Add User to Users Table:
1. In the left sidebar, click on "Table Editor"
2. Select the `users` table
3. Click "Insert row"
4. Fill in the details:
   - id: (copy the user ID from the Authentication/Users section)
   - email: `admin@university.edu`
   - name: `Admin User`
   - role: `admin`
5. Click "Save"

#### Test the Setup:
1. Visit your application at http://10.10.7.121:3000
2. Go to the login page
3. Enter the credentials:
   - Email: `admin@university.edu`
   - Password: `AdminPass123!`
4. You should be redirected to the admin dashboard

## Why This Happens

The RLS policies are designed to secure your database by only allowing authorized access. However, until an admin user is created with the proper role, the system can't access the database to check user roles, causing the loading issue.

## Security Note

After setting up the admin user, remember to:
1. Change the default password
2. Re-enable RLS policies if you disabled them
3. Keep your Supabase credentials secure

## Need More Help?

Run these diagnostic commands:
- `npm run diagnose:db` - Check database connectivity
- `npm run test:login` - Test admin login
- `npm run get-service-key` - Get instructions for service role key

Documentation:
- `manual-admin-setup.md` - Complete manual setup guide
- `SETUP_COMPLETE.md` - Summary of enhancements