// Check existing users and try to login with them
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkAndLogin() {
  console.log('📊 Checking existing users in database...\n');
  
  // Get all users from database
  const { data: dbUsers, error } = await supabase
    .from('users')
    .select('email, name, role');
  
  if (error) {
    console.log('❌ Error:', error.message);
    return;
  }
  
  console.log(`Found ${dbUsers?.length || 0} users in database:\n`);
  dbUsers.forEach(u => {
    console.log(`  - ${u.email} (${u.role}) - ${u.name}`);
  });
  
  console.log('\n\n💡 IMPORTANT: These users exist in the DATABASE but not in Supabase Auth.');
  console.log('\nTo enable login, you have 3 options:\n');
  
  console.log('OPTION 1: Manual Registration (EASIEST)');
  console.log('  1. Go to: http://10.10.7.121:3000/register');
  console.log('  2. Register with one of these emails:');
  dbUsers.slice(0, 3).forEach(u => {
    console.log(`     - ${u.email}`);
  });
  console.log('  3. Use password: Admin123!@# (for admin) or Student123! (for students)');
  console.log('  4. After registration, you can login immediately!\n');
  
  console.log('OPTION 2: Supabase Dashboard');
  console.log('  1. Go to https://app.supabase.com');
  console.log('  2. Authentication > Users');
  console.log('  3. Click "Add user"');
  console.log('  4. Create users with same emails as above');
  console.log('  5. Mark as "Auto Confirm"\n');
  
  console.log('OPTION 3: Wait and Retry');
  console.log('  Email rate limit resets after some time');
  console.log('  Wait 1 hour, then run: node complete-system-setup.js\n');
  
  console.log('═══════════════════════════════════════════════════');
  console.log('RECOMMENDED: Use OPTION 1 - Manual Registration');
  console.log('This bypasses email limits and works immediately!');
  console.log('═══════════════════════════════════════════════════\n');
}

checkAndLogin();
