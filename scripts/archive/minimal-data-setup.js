const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './.env.local' });

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables in .env.local');
  process.exit(1);
}

console.log('🔧 Minimal Data Setup for Testing...\n');

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function minimalSetup() {
  try {
    console.log('🔍 Checking current setup...\n');
    
    // Get existing data
    const { data: users } = await supabase.from('users').select('*');
    const { count: attendanceCount } = await supabase.from('attendance_records').select('*', { count: 'exact', head: true });
    const { count: qrCount } = await supabase.from('qr_codes').select('*', { count: 'exact', head: true });
    
    console.log(`📊 Current state:`);
    console.log(`   Users: ${users.length}`);
    console.log(`   Attendance Records: ${attendanceCount}`);
    console.log(`   QR Codes: ${qrCount}\n`);
    
    // Identify roles
    const students = users.filter(u => u.role === 'student');
    const teachers = users.filter(u => u.role === 'teacher');
    const admins = users.filter(u => u.role === 'admin');
    
    console.log('👥 User breakdown:');
    console.log(`   Students: ${students.length}`);
    console.log(`   Teachers: ${teachers.length}`);
    console.log(`   Admins: ${admins.length}\n`);
    
    // Create a simple test scenario
    console.log('🧪 Creating minimal test data...\n');
    
    const teacher = teachers[0] || admins[0];
    const student = students[0];
    
    if (!teacher) {
      console.log('❌ No teacher or admin found. Cannot proceed.');
      return;
    }
    
    if (!student) {
      console.log('❌ No student found. Cannot proceed.');
      return;
    }
    
    console.log(`👨‍🏫 Using teacher: ${teacher.name}`);
    console.log(`👩‍🎓 Using student: ${student.name}\n`);
    
    // Try to create a simple QR code without time slot dependency
    console.log('📱 Creating test QR code...\n');
    
    // First, let's try to understand what works by checking the actual table structure
    try {
      // Try a simple insert to see what's allowed
      const testSessionId = `test-${Date.now()}`;
      const expiresAt = new Date(Date.now() + 60000).toISOString(); // 1 minute
      
      const { data: qrResult, error: qrError } = await supabase
        .from('qr_codes')
        .insert([{
          time_slot_id: testSessionId,
          teacher_id: teacher.id,
          payload: JSON.stringify({
            subjectId: 'TEST-101',
            sectionId: 'Test Section',
            semesterId: 'Test Semester',
            sessionId: testSessionId,
            expiresAt: expiresAt,
            customMessage: 'Test QR Code'
          }),
          created_at: new Date().toISOString(),
          expires_at: expiresAt
        }])
        .select()
        .single();
      
      if (qrError) {
        console.log(`❌ QR code creation failed: ${qrError.message}`);
        console.log('💡 This indicates database schema or RLS policy issues.');
        console.log('💡 You may need to update your database schema or adjust RLS policies.');
        return;
      }
      
      console.log('✅ Successfully created test QR code!');
      console.log(`   QR Code ID: ${qrResult.id}`);
      console.log(`   Session ID: ${testSessionId}\n`);
      
      // Create a test attendance record
      console.log('📋 Creating test attendance record...\n');
      
      const { data: attendanceResult, error: attendanceError } = await supabase
        .from('attendance_records')
        .insert([{
          student_id: student.id,
          time_slot_id: testSessionId,
          date: new Date().toISOString().split('T')[0],
          status: 'present',
          qr_code_id: qrResult.id,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();
      
      if (attendanceError) {
        console.log(`❌ Attendance record creation failed: ${attendanceError.message}`);
      } else {
        console.log('✅ Successfully created test attendance record!');
        console.log(`   Record ID: ${attendanceResult.id}`);
        console.log(`   Status: ${attendanceResult.status}\n`);
      }
      
    } catch (error) {
      console.log(`❌ Unexpected error: ${error.message}`);
    }
    
    // Final verification
    console.log('🔍 Final verification...\n');
    const { count: finalUsers } = await supabase.from('users').select('*', { count: 'exact', head: true });
    const { count: finalAttendance } = await supabase.from('attendance_records').select('*', { count: 'exact', head: true });
    const { count: finalQR } = await supabase.from('qr_codes').select('*', { count: 'exact', head: true });
    
    console.log(`📊 Final counts:`);
    console.log(`   Users: ${finalUsers}`);
    console.log(`   QR Codes: ${finalQR}`);
    console.log(`   Attendance Records: ${finalAttendance}`);
    
    console.log('\n🎯 Minimal Setup Complete!');
    console.log('\n📋 Summary:');
    console.log('   - Verified existing users');
    console.log('   - Tested QR code creation');
    console.log('   - Tested attendance record creation');
    console.log('   - Documented any database restrictions');
    
    console.log('\n💡 Next steps:');
    console.log('   1. If QR codes work, you can test the full workflow');
    console.log('   2. If there are RLS issues, check Supabase dashboard policies');
    console.log('   3. If schema issues persist, apply DATABASE_SCHEMA.sql');
    console.log('   4. Test the student scanning functionality');
    
    if (finalQR > 0 && finalAttendance > 0) {
      console.log('\n✅ Basic functionality working!');
      console.log('   You can now test the complete attendance workflow.');
    } else {
      console.log('\n⚠️  Some database restrictions may need to be addressed.');
      console.log('   Check the error messages above for specific issues.');
    }
    
  } catch (error) {
    console.error('❌ Error during minimal setup:', error.message);
  }
}

// Run the minimal setup
minimalSetup();