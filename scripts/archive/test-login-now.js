// Quick Login Test
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testLogin() {
  console.log('Testing Admin Login...\n');
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'admin@university.edu',
    password: 'Admin123!@#'
  });
  
  if (error) {
    console.log('❌ Login FAILED:', error.message);
    console.log('\nThis means:');
    console.log('1. User was not created in Supabase Auth');
    console.log('2. Or wrong password');
    console.log('\nSolution: Run complete setup again');
  } else {
    console.log('✅ Login SUCCESS!');
    console.log('User ID:', data.user.id);
    console.log('Email:', data.user.email);
    
    // Check users table
    const { data: userData } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();
    
    if (userData) {
      console.log('\n✅ User data found in database:');
      console.log('Name:', userData.name);
      console.log('Role:', userData.role);
    } else {
      console.log('\n⚠️  User exists in auth but NOT in users table!');
    }
  }
}

testLogin();
