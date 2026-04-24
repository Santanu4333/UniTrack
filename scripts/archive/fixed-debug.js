// Fixed script to debug users table
// Run this script using: node fixed-debug.js

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Read environment variables from .env.local file
function loadEnvVariables() {
  const envPath = path.resolve(__dirname, '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const lines = envContent.split('\n');
    
    lines.forEach(line => {
      if (line.trim() && !line.startsWith('#')) {
        const [key, value] = line.split('=');
        if (key && value) {
          process.env[key.trim()] = value.trim().replace(/['"]/g, '');
        }
      }
    });
  }
}

// Load environment variables
loadEnvVariables();

// Get Supabase credentials from environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: Supabase URL and/or Anon Key not found in environment variables');
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local');
  process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

async function fixedDebug() {
  try {
    console.log('Fixed database debugging...\n');
    
    // 1. Try to select from users table (without aggregate function)
    console.log('1. Trying to select from users table...');
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('*')
      .limit(1);
    
    if (usersError) {
      console.error('   ❌ Error selecting from users table:', usersError.message);
    } else {
      console.log('   ✅ Successfully selected from users table');
    }
    
    // 2. Check the structure of the users table
    console.log('\n2. Checking users table structure...');
    // We'll just try to insert a record and see what happens
    
    // Generate a random email for testing
    const randomId = Math.random().toString(36).substring(2, 10);
    const testEmail = `test-${randomId}@example.com`;
    
    console.log(`   Testing with email: ${testEmail}`);
    
    // First, sign up a test user to get a valid user ID
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testEmail,
      password: 'DebugPass123!'
    });
    
    if (authError) {
      console.error('   ❌ Error signing up test user:', authError.message);
      return;
    }
    
    console.log('   ✅ Signed up test user');
    
    if (authData.user) {
      // Wait a bit for the auth user to be created
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Try to insert user profile
      const testUser = {
        id: authData.user.id,
        email: testEmail,
        name: 'Debug Test User',
        role: 'student',
        student_id: 'DEBUG12345',
        semester: 'BCA Semester 1',
        section: 'Section A'
      };
      
      console.log('   Attempting to insert user profile:', JSON.stringify(testUser, null, 2));
      
      const { data: insertData, error: insertError } = await supabase.from('users').insert([testUser]);
      
      if (insertError) {
        console.error('   ❌ Error inserting user profile:', insertError.message);
        console.error('   Error details:', JSON.stringify(insertError, null, 2));
      } else {
        console.log('   ✅ User profile inserted successfully');
        
        // Clean up - delete the test user
        await supabase.from('users').delete().eq('email', testEmail);
        console.log('   🧹 User profile cleaned up');
      }
    }
    
    console.log('\n🎉 Fixed debugging completed!');
    
  } catch (err) {
    console.error('Unexpected error:', err.message);
    process.exit(1);
  }
}

fixedDebug();