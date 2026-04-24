import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkTables() {
  console.log('🔍 Checking database tables...\n');
  
  try {
    // Check what tables exist
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');
    
    if (tablesError) {
      console.error('Error fetching tables:', tablesError.message);
      return;
    }
    
    console.log('📋 Available tables:');
    tables.forEach(table => {
      console.log(`  - ${table.table_name}`);
    });
    
    console.log('\n🔍 Checking specific table structures...\n');
    
    // Check attendance table structure
    try {
      const { data: attendanceColumns, error: attendanceError } = await supabase
        .from('information_schema.columns')
        .select('column_name, data_type')
        .eq('table_name', 'attendance')
        .eq('table_schema', 'public');
      
      if (!attendanceError && attendanceColumns && attendanceColumns.length > 0) {
        console.log('✅ attendance table exists with columns:');
        attendanceColumns.forEach(col => {
          console.log(`  - ${col.column_name} (${col.data_type})`);
        });
      } else {
        console.log('❌ attendance table not found or inaccessible');
      }
    } catch (e) {
      console.log('❌ Error checking attendance table:', e.message);
    }
    
    // Check attendance_records table structure
    try {
      const { data: recordsColumns, error: recordsError } = await supabase
        .from('information_schema.columns')
        .select('column_name, data_type')
        .eq('table_name', 'attendance_records')
        .eq('table_schema', 'public');
      
      if (!recordsError && recordsColumns && recordsColumns.length > 0) {
        console.log('\n✅ attendance_records table exists with columns:');
        recordsColumns.forEach(col => {
          console.log(`  - ${col.column_name} (${col.data_type})`);
        });
      } else {
        console.log('\n❌ attendance_records table not found or inaccessible');
      }
    } catch (e) {
      console.log('\n❌ Error checking attendance_records table:', e.message);
    }
    
    // Test simple data insertion
    console.log('\n🧪 Testing data insertion...');
    const testData = {
      student_id: 'test-student-id',
      time_slot_id: 'test-time-slot-id',
      date: new Date().toISOString().split('T')[0],
      status: 'present',
      qr_code_id: 'test-qr-id',
      created_at: new Date().toISOString()
    };
    
    const { data, error } = await supabase
      .from('attendance_records')
      .insert([testData]);
    
    if (error) {
      console.log('❌ Insert test failed:', error.message);
      console.log('Error details:', error);
    } else {
      console.log('✅ Insert test successful');
      console.log('Inserted data:', data);
    }
    
  } catch (err) {
    console.error('Unexpected error:', err.message);
  }
}

checkTables();