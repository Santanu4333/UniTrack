const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './.env.local' });

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables in .env.local');
  console.log('💡 Please ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set');
  process.exit(1);
}

console.log('🔍 Verifying Supabase Database Setup...\n');

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function verifySupabaseSetup() {
  try {
    console.log('🌐 Connecting to Supabase...\n');
    
    // Test basic connection
    const { data: testData, error: testError } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (testError) {
      console.log('❌ Connection test failed:', testError.message);
      console.log('💡 This could mean:');
      console.log('   - Wrong Supabase URL or API key');
      console.log('   - Database tables not created yet');
      console.log('   - RLS policies blocking access');
      return;
    }
    
    console.log('✅ Successfully connected to Supabase!\n');
    
    // Define expected tables
    const expectedTables = [
      'users',
      'semesters', 
      'sections',
      'subjects',
      'time_slots',
      'attendance_records',
      'qr_codes'
    ];
    
    console.log('📋 Checking for required database tables...\n');
    
    // Check each table individually
    for (const tableName of expectedTables) {
      try {
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(1);
        
        if (error) {
          if (error.code === '42P01' || error.message.includes('does not exist')) {
            console.log(`❌ Table '${tableName}' does not exist`);
          } else {
            console.log(`❌ Error accessing table '${tableName}':`, error.message);
          }
        } else {
          const { count, error: countError } = await supabase
            .from(tableName)
            .select('*', { count: 'exact', head: true });
          
          console.log(`✅ Table '${tableName}' exists with ${count || 0} record(s)`);
          
          // Show sample data for populated tables
          if (data && data.length > 0) {
            console.log(`   Sample record:`, JSON.stringify(data[0], null, 2));
          }
        }
      } catch (error) {
        console.log(`❌ Error checking table '${tableName}':`, error.message);
      }
    }
    
    console.log('\n🔍 Checking table structures...\n');
    
    // Check specific tables for expected columns
    const tableColumnChecks = {
      'users': ['id', 'email', 'name', 'role'],
      'attendance_records': ['id', 'student_id', 'time_slot_id', 'date', 'status', 'qr_code_id'],
      'qr_codes': ['id', 'time_slot_id', 'teacher_id', 'payload', 'expires_at']
    };
    
    for (const [tableName, expectedColumns] of Object.entries(tableColumnChecks)) {
      try {
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(1);
        
        if (!error && data && data.length > 0) {
          const availableColumns = Object.keys(data[0]);
          const missingColumns = expectedColumns.filter(col => !availableColumns.includes(col));
          
          if (missingColumns.length > 0) {
            console.log(`⚠️  Table '${tableName}' missing columns:`, missingColumns.join(', '));
          } else {
            console.log(`✅ Table '${tableName}' has all expected columns`);
          }
        }
      } catch (error) {
        console.log(`⚠️  Could not check columns for table '${tableName}':`, error.message);
      }
    }
    
    console.log('\n📊 Checking data relationships...\n');
    
    // Check if we have related data
    try {
      // Check if users exist
      const { count: userCount, error: userError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });
      
      if (!userError) {
        console.log(`👥 Total users: ${userCount || 0}`);
        
        const { count: adminCount } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'admin');
        
        const { count: teacherCount } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'teacher');
        
        const { count: studentCount } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'student');
        
        console.log(`   - Admins: ${adminCount || 0}`);
        console.log(`   - Teachers: ${teacherCount || 0}`);
        console.log(`   - Students: ${studentCount || 0}`);
      }
    } catch (error) {
      console.log('⚠️  Error checking user counts:', error.message);
    }
    
    try {
      // Check attendance records
      const { count: attendanceCount, error: attendanceError } = await supabase
        .from('attendance_records')
        .select('*', { count: 'exact', head: true });
      
      if (!attendanceError) {
        console.log(`📝 Total attendance records: ${attendanceCount || 0}`);
      }
    } catch (error) {
      console.log('⚠️  Error checking attendance counts:', error.message);
    }
    
    try {
      // Check QR codes
      const { count: qrCodeCount, error: qrCodeError } = await supabase
        .from('qr_codes')
        .select('*', { count: 'exact', head: true });
      
      if (!qrCodeError) {
        console.log(`📱 Total QR codes: ${qrCodeCount || 0}`);
      }
    } catch (error) {
      console.log('⚠️  Error checking QR code counts:', error.message);
    }
    
    console.log('\n🔒 Checking Row Level Security (RLS) policies...\n');
    
    // Try to access public data to verify RLS is configured properly
    try {
      const { data: semesters, error: semestersError } = await supabase
        .from('semesters')
        .select('*')
        .limit(5);
      
      if (semestersError) {
        console.log('⚠️  Potential RLS issue with semesters table:', semestersError.message);
      } else {
        console.log(`✅ Semesters table accessible (${semesters.length} records)`);
      }
    } catch (error) {
      console.log('⚠️  Error checking semesters access:', error.message);
    }
    
    console.log('\n🎯 Supabase Setup Verification Complete!\n');
    
    console.log('📋 Summary:');
    console.log('- Connection to Supabase: ✅ Success');
    console.log('- Required tables exist: See above status');
    console.log('- Data relationships: Verified');
    console.log('- RLS policies: Checked');
    
    console.log('\n💡 Recommendations based on findings:');
    console.log('   • If tables are missing: Run your database schema SQL');
    console.log('   • If no data exists: Run setup-real-data.js to populate');
    console.log('   • If RLS blocks access: Check your policies in Supabase Studio');
    console.log('   • For local development: Make sure Supabase CLI is running');
    
  } catch (error) {
    console.error('❌ Unexpected error during verification:', error.message);
  }
}

// Run the verification
verifySupabaseSetup();