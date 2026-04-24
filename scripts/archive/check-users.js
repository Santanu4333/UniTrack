const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkUsers() {
  console.log('Checking users in database...\n');
  
  const { data, error } = await supabase.from('users').select('email, name, role');
  
  if (error) {
    console.error('Error:', error.message);
    return;
  }
  
  if (data && data.length > 0) {
    console.log(`Found ${data.length} user(s):\n`);
    data.forEach(u => {
      console.log(`- Email: ${u.email}`);
      console.log(`  Name: ${u.name}`);
      console.log(`  Role: ${u.role}`);
      console.log('');
    });
  } else {
    console.log('No users found in database.');
    console.log('\nYou need to register a new user first at: http://10.10.7.121:3000/register');
  }
}

checkUsers();
