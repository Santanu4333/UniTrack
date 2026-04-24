// Simple Admin Login Test
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testAdminLogin() {
  console.log('🔐 Testing Admin Login...\n');
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'admin@university.edu',
    password: 'Admin123!@#'
  });
  
  if (error) {
    console.log('❌ Login failed:', error.message);
    console.log('\n💡 The admin account exists in database but not in Supabase Auth.');
    console.log('\nQUICK SOLUTION:');
    console.log('Just register once at: http://10.10.7.121:3000/register');
    console.log('Use: admin@university.edu / Admin123!@#');
    console.log('This will link the database user to auth - takes 30 seconds!\n');
  } else {
    console.log('✅ Login successful!');
    console.log('User:', data.user.email);
    console.log('\n🎉 You can now login at: http://10.10.7.121:3000/login');
  }
}

testAdminLogin();
