// Diagnostic script to check database structure
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://zoqdtiscfyieyiqtlbmm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvcWR0aXNjZnlpZXlpcXRsYm1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4OTg0MDMsImV4cCI6MjA4MTQ3NDQwM30.fY35Q02qx-VlzOLDXqaVPg8fzPWwnK_APSVEMriDEBQ';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function diagnoseDatabase() {
  console.log('🔍 Diagnosing database structure...\n');

  try {
    // Check what tables exist
    console.log('1. Checking existing tables...');
    
    const tables = ['users', 'semesters', 'sections', 'subjects', 'time_slots', 'attendance_records', 'qr_codes'];
    
    for (const table of tables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('count', { count: 'exact', head: true });
        
        if (error) {
          console.log(`❌ ${table}: ${error.message}`);
        } else {
          console.log(`✅ ${table}: ${data?.[0]?.count || 0} records`);
        }
      } catch (e) {
        console.log(`❌ ${table}: Error - ${e.message}`);
      }
    }

    // Check table structure
    console.log('\n2. Checking table structure...');
    
    // Try to get sample data from each table
    for (const table of tables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        if (error) {
          console.log(`❌ ${table}: ${error.message}`);
        } else {
          console.log(`✅ ${table}: Structure OK`);
          if (data && data.length > 0) {
            console.log(`   Sample columns: ${Object.keys(data[0]).join(', ')}`);
          }
        }
      } catch (e) {
        console.log(`❌ ${table}: Error - ${e.message}`);
      }
    }

    // Check RLS status
    console.log('\n3. Checking RLS policies...');
    
    // This is a simplified check - in reality, you'd need to query the policies directly
    console.log('Note: RLS policies need to be checked in Supabase dashboard');

  } catch (error) {
    console.error('❌ Diagnosis failed:', error.message);
  }
}

diagnoseDatabase();