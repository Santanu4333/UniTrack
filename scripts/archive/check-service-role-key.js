require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('\n🔍 SUPABASE SERVICE ROLE KEY DIAGNOSTIC\n');
console.log('═'.repeat(60));

console.log('\n📍 Supabase URL:', supabaseUrl || '❌ NOT SET');
console.log('🔑 Service Role Key:', serviceRoleKey ? '✅ SET' : '❌ NOT SET');

if (serviceRoleKey) {
  console.log('\n📋 Service Role Key Analysis:');
  console.log('   Length:', serviceRoleKey.length, 'characters');
  console.log('   Format:', serviceRoleKey.startsWith('sb_secret_') ? '⚠️  Database password format' : '✅ JWT token format');
  
  if (serviceRoleKey.startsWith('sb_secret_')) {
    console.log('\n❌ ISSUE DETECTED!');
    console.log('   You are using a DATABASE PASSWORD, not a SERVICE ROLE KEY');
    console.log('\n📖 HOW TO GET THE CORRECT SERVICE ROLE KEY:');
    console.log('   1. Go to: https://app.supabase.com');
    console.log('   2. Select your project');
    console.log('   3. Click Settings (gear icon)');
    console.log('   4. Click "API" in the left sidebar');
    console.log('   5. Find "Service Role Key" section');
    console.log('   6. Click "Reveal" or "Copy"');
    console.log('   7. The key should look like: eyJhbGciOiJIUzI1NiIsInR5cCI6...');
    console.log('   8. Update your .env.local file with this key');
    
    console.log('\n⚠️  IMPORTANT:');
    console.log('   - Service role keys start with "eyJ" (JWT format)');
    console.log('   - Database secrets start with "sb_secret_"');
    console.log('   - You need the JWT service role key, NOT the database password');
  } else {
    console.log('\n✅ Service role key format looks correct!');
  }
}

console.log('\n' + '═'.repeat(60));
console.log('\n🔧 TESTING CONNECTION...\n');

if (!supabaseUrl || !serviceRoleKey) {
  console.log('❌ Cannot test: Missing environment variables');
  process.exit(1);
}

// Try to create a test client
try {
  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  // Test by trying to list users
  supabaseAdmin.auth.admin.listUsers()
    .then(({ data, error }) => {
      if (error) {
        console.log('❌ Service role key test FAILED');
        console.log('   Error:', error.message);
        console.log('\n📖 SOLUTION:');
        console.log('   Get your correct service role key from:');
        console.log('   https://app.supabase.com/project/_/settings/api');
      } else {
        console.log('✅ Service role key is working!');
        console.log('   Total users in system:', data.users.length);
        console.log('\n🎉 You can now create teachers from the admin panel!');
      }
      console.log('\n' + '═'.repeat(60) + '\n');
    })
    .catch(err => {
      console.log('❌ Connection test failed');
      console.log('   Error:', err.message);
      console.log('\n' + '═'.repeat(60) + '\n');
    });
} catch (err) {
  console.log('❌ Failed to create Supabase client');
  console.log('   Error:', err.message);
  console.log('\n' + '═'.repeat(60) + '\n');
}
