// Script to verify the complete setup of the University Attendance Management System
// Run this script using: node verify-setup.js

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying University Attendance Management System Setup...\n');

// Check if required files exist
const requiredFiles = [
  '.env.local',
  'create-admin-user.js',
  'manual-admin-setup.md',
  'test-login.js',
  'setup-admin-user.js',
  'get-service-key.js'
];

let allFilesExist = true;
console.log('📁 Checking required files:');
requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`  ✅ ${file}`);
  } else {
    console.log(`  ❌ ${file} (missing)`);
    allFilesExist = false;
  }
});

console.log('');

// Check environment variables
console.log('🔐 Checking environment variables:');
const envPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const hasUrl = envContent.includes('NEXT_PUBLIC_SUPABASE_URL');
  const hasAnonKey = envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  const hasServiceKey = envContent.includes('SUPABASE_SERVICE_ROLE_KEY');
  
  console.log(`  ${hasUrl ? '✅' : '❌'} NEXT_PUBLIC_SUPABASE_URL`);
  console.log(`  ${hasAnonKey ? '✅' : '❌'} NEXT_PUBLIC_SUPABASE_ANON_KEY`);
  console.log(`  ${hasServiceKey ? '✅' : '⚠️'} SUPABASE_SERVICE_ROLE_KEY (optional for manual setup)`);
} else {
  console.log('  ❌ .env.local file not found');
}

console.log('');

// Summary
console.log('📋 Setup Summary:');
if (allFilesExist) {
  console.log('  ✅ All required files are present');
} else {
  console.log('  ❌ Some required files are missing');
}

console.log('');
console.log('🚀 Next Steps:');
console.log('1. If you have the Supabase Service Role Key:');
console.log('   - Add it to your .env.local file');
console.log('   - Run: npm run setup:admin');
console.log('');
console.log('2. If you don\'t have the Service Role Key:');
console.log('   - Follow the manual setup guide in manual-admin-setup.md');
console.log('   - Run: npm run get-service-key (for instructions on getting the key)');
console.log('');
console.log('3. To test if login works:');
console.log('   - Run: npm run test:login');
console.log('');
console.log('🔐 Default Admin Credentials:');
console.log('   Email: admin@university.edu');
console.log('   Password: AdminPass123!');
console.log('   (Remember to change the password after first login)');