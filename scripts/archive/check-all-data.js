require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkRealData() {
  const tables = ['users', 'semesters', 'sections', 'subjects', 'time_slots', 'attendance_records', 'qr_codes', 'attendance'];
  
  console.log('📊 DATA AUDIT REPORT\n');
  console.log('==================================================');
  
  for (const table of tables) {
    try {
      const { data, count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: false })
        .limit(1);
      
      if (error) {
        console.log(`❌ Table [${table}]: Error - ${error.message}`);
      } else {
        console.log(`✅ Table [${table}]: ${count} records found`);
        if (data && data.length > 0) {
          const sample = data[0];
          console.log(`   Sample: ${JSON.stringify(sample).substring(0, 100)}...`);
        }
      }
    } catch (e) {
      console.log(`❌ Table [${table}]: Exception - ${e.message}`);
    }
  }
  console.log('==================================================\n');
}

checkRealData();
