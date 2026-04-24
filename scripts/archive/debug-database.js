// Script to debug database connection and table structure
// Run this script using: node debug-database.js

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

async function debugDatabase() {
  try {
    console.log('Debugging database connection and structure...\n');
    
    // 1. Test connection by getting table names
    console.log('1. Getting list of tables...');
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');
    
    if (tablesError) {
      console.error('   ❌ Error getting table list:', tablesError.message);
    } else {
      console.log('   ✅ Connected to database successfully');
      console.log('   Tables in public schema:');
      tables.forEach(table => {
        console.log('     -', table.table_name);
      });
    }
    
    // 2. Check users table structure
    console.log('\n2. Checking users table structure...');
    const { data: usersColumns, error: usersColumnsError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_schema', 'public')
      .eq('table_name', 'users')
      .order('ordinal_position');
    
    if (usersColumnsError) {
      console.error('   ❌ Error getting users table structure:', usersColumnsError.message);
    } else {
      console.log('   ✅ Users table structure:');
      usersColumns.forEach(column => {
        console.log(`     - ${column.column_name} (${column.data_type}, ${column.is_nullable === 'YES' ? 'nullable' : 'not nullable'})`);
      });
    }
    
    // 3. Try to insert a test user
    console.log('\n3. Testing user insertion...');
    const testUser = {
      id: '00000000-0000-0000-0000-000000000000', // Dummy UUID
      email: 'test@example.com',
      name: 'Test User',
      role: 'student',
      student_id: 'STU12345',
      semester: 'BCA Semester 1',
      section: 'Section A'
    };
    
    // First, delete any existing test user
    await supabase.from('users').delete().eq('email', 'test@example.com');
    
    // Try to insert test user
    const { data: insertData, error: insertError } = await supabase.from('users').insert([testUser]);
    
    if (insertError) {
      console.error('   ❌ Error inserting test user:', insertError.message);
      console.error('   Error details:', insertError);
    } else {
      console.log('   ✅ Test user inserted successfully');
      
      // Clean up - delete the test user
      await supabase.from('users').delete().eq('email', 'test@example.com');
      console.log('   🧹 Test user cleaned up');
    }
    
    console.log('\n🎉 Database debugging completed!');
    
  } catch (err) {
    console.error('Unexpected error:', err.message);
    process.exit(1);
  }
}

debugDatabase();