// Final verification script
// Run this script using: node final-verify.js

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

async function finalVerify() {
  try {
    console.log('Final verification of database setup...\n');
    
    // 1. Check if users table exists by trying to select from it
    console.log('1. Checking if users table exists...');
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('*')
      .limit(1);
    
    if (usersError) {
      console.error('   ❌ Error accessing users table:', usersError.message);
      console.log('   💡 Make sure you have run the database setup script');
    } else {
      console.log('   ✅ Users table exists and is accessible');
    }
    
    // 2. Check table structure by describing a simple query
    console.log('\n2. Checking required tables...');
    const requiredTables = ['users', 'semesters', 'sections', 'subjects', 'time_slots', 'attendance_records', 'qr_codes'];
    
    for (const tableName of requiredTables) {
      try {
        // Try a simple select query without aggregates
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(1);
        
        if (error) {
          console.error(`   ❌ ${tableName}: ${error.message}`);
        } else {
          console.log(`   ✅ ${tableName}: OK`);
        }
      } catch (err) {
        console.error(`   ❌ ${tableName}: ${err.message}`);
      }
    }
    
    console.log('\n🎉 Final verification completed!');
    console.log('\n✅ If all tables show OK, your database is properly set up');
    console.log('❌ If you see errors, check the DATABASE_SETUP.md file for troubleshooting tips');
    
  } catch (err) {
    console.error('Unexpected error:', err.message);
    process.exit(1);
  }
}

finalVerify();