// Quick start script - Opens the application and shows setup instructions
const { exec } = require('child_process');
const fs = require('fs');

console.log('🚀 University Attendance Management System - Quick Start\n');

// Show that the server is running
console.log('✅ Development server is running at: http://10.10.7.121:3000\n');

// Show setup instructions
console.log('📋 Next Steps to Complete Setup:\n');

console.log('1. Set Up the Admin User:');
console.log('   Since you don\'t have the Supabase Service Role Key, follow these manual steps:\n');

console.log('   a. Open your web browser and go to: https://app.supabase.com/');
console.log('   b. Log in to your Supabase account');
console.log('   c. Select your project\n');

console.log('2. Create the Admin User in Supabase:');
console.log('   a. In the left sidebar, click on "Authentication"');
console.log('   b. Click on "Users"');
console.log('   c. Click "Add user"');
console.log('   d. Enter the following details:');
console.log('      - Email: admin@university.edu');
console.log('      - Password: AdminPass123!');
console.log('      - Name: Admin User');
console.log('   e. Click "Save"\n');

console.log('3. Add User to Users Table:');
console.log('   a. In the left sidebar, click on "Table Editor"');
console.log('   b. Select the `users` table');
console.log('   c. Click "Insert row"');
console.log('   d. Fill in the details:');
console.log('      - id: (copy the user ID from the Authentication/Users section)');
console.log('      - email: admin@university.edu');
console.log('      - name: Admin User');
console.log('      - role: admin');
console.log('   e. Click "Save"\n');

console.log('4. Test the Setup:');
console.log('   a. Visit your application at http://10.10.7.121:3000');
console.log('   b. Go to the login page');
console.log('   c. Enter the credentials:');
console.log('      - Email: admin@university.edu');
console.log('      - Password: AdminPass123!');
console.log('   d. You should be redirected to the admin dashboard\n');

console.log('🔐 Default Admin Credentials:');
console.log('   Email: admin@university.edu');
console.log('   Password: AdminPass123!');
console.log('   (Remember to change the password after first login)\n');

console.log('📖 For detailed instructions, see:');
console.log('   - manual-admin-setup.md');
console.log('   - SETUP_COMPLETE.md');
console.log('   - START_HERE.md\n');

// Try to open the browser automatically (Windows)
try {
  exec('start http://10.10.7.121:3000', (error) => {
    if (error) {
      console.log('💡 Tip: Manually open your browser and go to http://10.10.7.121:3000');
    } else {
      console.log('🌐 Opening http://10.10.7.121:3000 in your default browser...');
    }
  });
} catch (err) {
  console.log('💡 Tip: Manually open your browser and go to http://10.10.7.121:3000');
}