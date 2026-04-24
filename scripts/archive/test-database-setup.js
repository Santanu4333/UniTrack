// Script to test database setup
// Run this script using: node test-database-setup.js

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

async function testDatabaseSetup() {
  try {
    console.log('Testing database setup...');
    
    // Test 1: Check if users table exists
    console.log('\n1. Checking users table...');
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('count()');
    
    if (usersError) {
      console.error('   ❌ Error accessing users table:', usersError.message);
    } else {
      console.log('   ✅ Users table exists and is accessible');
    }
    
    // Test 2: Check if semesters table exists
    console.log('\n2. Checking semesters table...');
    const { data: semestersData, error: semestersError } = await supabase
      .from('semesters')
      .select('count()');
    
    if (semestersError) {
      console.error('   ❌ Error accessing semesters table:', semestersError.message);
    } else {
      console.log('   ✅ Semesters table exists and is accessible');
    }
    
    // Test 3: Check if sections table exists
    console.log('\n3. Checking sections table...');
    const { data: sectionsData, error: sectionsError } = await supabase
      .from('sections')
      .select('count()');
    
    if (sectionsError) {
      console.error('   ❌ Error accessing sections table:', sectionsError.message);
    } else {
      console.log('   ✅ Sections table exists and is accessible');
    }
    
    // Test 4: Check if subjects table exists
    console.log('\n4. Checking subjects table...');
    const { data: subjectsData, error: subjectsError } = await supabase
      .from('subjects')
      .select('count()');
    
    if (subjectsError) {
      console.error('   ❌ Error accessing subjects table:', subjectsError.message);
    } else {
      console.log('   ✅ Subjects table exists and is accessible');
    }
    
    // Test 5: Check if time_slots table exists
    console.log('\n5. Checking time_slots table...');
    const { data: timeSlotsData, error: timeSlotsError } = await supabase
      .from('time_slots')
      .select('count()');
    
    if (timeSlotsError) {
      console.error('   ❌ Error accessing time_slots table:', timeSlotsError.message);
    } else {
      console.log('   ✅ Time slots table exists and is accessible');
    }
    
    // Test 6: Check if attendance_records table exists
    console.log('\n6. Checking attendance_records table...');
    const { data: attendanceRecordsData, error: attendanceRecordsError } = await supabase
      .from('attendance_records')
      .select('count()');
    
    if (attendanceRecordsError) {
      console.error('   ❌ Error accessing attendance_records table:', attendanceRecordsError.message);
    } else {
      console.log('   ✅ Attendance records table exists and is accessible');
    }
    
    // Test 7: Check if qr_codes table exists
    console.log('\n7. Checking qr_codes table...');
    const { data: qrCodesData, error: qrCodesError } = await supabase
      .from('qr_codes')
      .select('count()');
    
    if (qrCodesError) {
      console.error('   ❌ Error accessing qr_codes table:', qrCodesError.message);
    } else {
      console.log('   ✅ QR codes table exists and is accessible');
    }
    
    console.log('\n🎉 Database setup test completed!');
    console.log('If all tables show as accessible, your database is properly set up.');
    
  } catch (err) {
    console.error('Unexpected error:', err.message);
    process.exit(1);
  }
}

testDatabaseSetup();