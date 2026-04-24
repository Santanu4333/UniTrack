// Setup with Service Role Key for Admin Creation
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Using anon key - will try direct SQL via RPC or admin API
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function setupWithServiceRole() {
  console.log('🔧 Setting up users with available credentials...\n');

  // First, check if we can access the database
  const { data: test, error: testError } = await supabase
    .from('users')
    .select('email', { count: 'exact', head: true });
  
  if (testError) {
    console.log('❌ Database access error:', testError.message);
    console.log('\n⚠️  IMPORTANT: You need to add your SUPABASE_SERVICE_ROLE_KEY to .env.local');
    console.log('\nGet it from:');
    console.log('1. Go to https://app.supabase.com');
    console.log('2. Select your project');
    console.log('3. Go to Settings > API');
    console.log('4. Copy "service_role" key (NOT anon key)');
    console.log('5. Add to .env.local as: SUPABASE_SERVICE_ROLE_KEY=your_key_here\n');
    return;
  }

  console.log('✅ Database connected\n');

  // Check existing users
  const { data: existingUsers } = await supabase.from('users').select('email, role');
  console.log(`Current users in database: ${existingUsers?.length || 0}`);
  if (existingUsers && existingUsers.length > 0) {
    existingUsers.forEach(u => {
      console.log(`  - ${u.email} (${u.role})`);
    });
  }

  console.log('\nℹ️  NOTE: To create auth users, you need service_role key.');
  console.log('Without it, users can only be created through:');
  console.log('  1. Manual signup at: http://10.10.7.121:3000/register');
  console.log('  2. Or Supabase dashboard Authentication > Users > Add user\n');

  // Show what's needed
  console.log('\n═══════════════════════════════════════════════════');
  console.log('RECOMMENDED NEXT STEPS:');
  console.log('═══════════════════════════════════════════════════\n');
  console.log('Option 1: Add Service Role Key (Recommended)');
  console.log('  1. Get service_role key from Supabase dashboard');
  console.log('  2. Add to .env.local as SUPABASE_SERVICE_ROLE_KEY');
  console.log('  3. Run: node complete-system-setup.js\n');
  
  console.log('Option 2: Manual User Creation');
  console.log('  1. Go to: http://10.10.7.121:3000/register');
  console.log('  2. Create admin account manually');
  console.log('  3. Login and use the system\n');
  
  console.log('Option 3: Supabase Dashboard');
  console.log('  1. Go to Supabase dashboard');
  console.log('  2. Authentication > Users');
  console.log('  3. Click "Add user"');
  console.log('  4. Create users manually\n');
  console.log('═══════════════════════════════════════════════════\n');
}

setupWithServiceRole();
