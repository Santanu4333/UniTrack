const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './.env.local' });

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables in .env.local');
  process.exit(1);
}

console.log('⚡ Quick Real Data Population...\n');

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function quickPopulate() {
  try {
    console.log('🔍 Analyzing current database structure...\n');
    
    // Get existing users
    const { data: users } = await supabase.from('users').select('*');
    console.log(`👥 Found ${users.length} users:`);
    users.forEach(u => console.log(`   - ${u.name} (${u.role})`));
    
    const students = users.filter(u => u.role === 'student');
    const teachers = users.filter(u => u.role === 'teacher');
    const admins = users.filter(u => u.role === 'admin');
    
    console.log(`\n📊 Current breakdown:`);
    console.log(`   Students: ${students.length}`);
    console.log(`   Teachers: ${teachers.length}`);
    console.log(`   Admins: ${admins.length}`);
    
    // If no students, create some
    if (students.length === 0) {
      console.log('\n👥 Creating sample students...\n');
      
      const sampleStudents = [
        { name: 'John Student', email: 'john.student@example.com' },
        { name: 'Jane Student', email: 'jane.student@example.com' },
        { name: 'Mike Student', email: 'mike.student@example.com' }
      ];
      
      for (const student of sampleStudents) {
        // Check if exists
        const existing = users.find(u => u.email === student.email);
        if (existing) {
          console.log(`   ✅ Using existing: ${student.name}`);
          continue;
        }
        
        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: student.email,
          password: 'StudentPass123!',
          options: {
            data: {
              name: student.name
            }
          }
        });
        
        if (authError) {
          console.log(`   ⚠️  Auth error for ${student.name}: ${authError.message}`);
          continue;
        }
        
        // Create user profile
        const { data: userProfile, error: profileError } = await supabase
          .from('users')
          .insert([{
            id: authData.user.id,
            email: student.email,
            name: student.name,
            role: 'student',
            student_id: `STU${Math.floor(Math.random() * 1000)}`,
            semester: 'BCA Semester 1',
            section: 'Section A'
          }])
          .select()
          .single();
        
        if (profileError) {
          console.log(`   ⚠️  Profile error for ${student.name}: ${profileError.message}`);
        } else {
          console.log(`   ✅ Created: ${student.name}`);
        }
      }
      
      // Refresh users list
      const { data: updatedUsers } = await supabase.from('users').select('*');
      students.push(...updatedUsers.filter(u => u.role === 'student' && !students.some(s => s.id === u.id)));
    }
    
    // Use admin as teacher if no teachers
    let teacherToUse = teachers[0];
    if (!teacherToUse && admins.length > 0) {
      teacherToUse = admins[0];
      console.log(`\n👨‍🏫 Using admin "${teacherToUse.name}" as teacher for QR codes`);
    } else if (teacherToUse) {
      console.log(`\n👨‍🏫 Using teacher "${teacherToUse.name}" for QR codes`);
    } else {
      console.log('\n❌ No teacher or admin available. Cannot create QR codes.');
      return;
    }
    
    if (students.length === 0) {
      console.log('\n❌ No students available. Cannot create attendance records.');
      return;
    }
    
    // Create some time slots first (needed for QR codes)
    console.log('\n⏰ Creating time slots...\n');
    
    const timeSlotsData = [
      { day: 'Monday', start_time: '09:00:00', end_time: '10:00:00' },
      { day: 'Tuesday', start_time: '10:00:00', end_time: '11:00:00' },
      { day: 'Wednesday', start_time: '11:00:00', end_time: '12:00:00' }
    ];
    
    const createdTimeSlots = [];
    for (const slot of timeSlotsData) {
      const { data: timeSlot, error: slotError } = await supabase
        .from('time_slots')
        .insert([slot])
        .select()
        .single();
      
      if (slotError) {
        console.log(`   ⚠️  Failed to create time slot: ${slotError.message}`);
      } else {
        console.log(`   ✅ Created time slot for ${slot.day}`);
        createdTimeSlots.push(timeSlot);
      }
    }
    
    // Create QR codes using actual time slot IDs
    console.log('\n📱 Creating QR codes...\n');
    
    const createdQRCodes = [];
    const subjects = ['BCA-101', 'BCA-102', 'BCA-201'];
    
    for (let i = 0; i < Math.min(5, createdTimeSlots.length); i++) {
      const timeSlot = createdTimeSlots[i];
      const subjectCode = subjects[i % subjects.length];
      
      const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours
      
      const { data: qrCode, error: qrError } = await supabase
        .from('qr_codes')
        .insert([{
          time_slot_id: timeSlot.id, // Use actual time slot ID (UUID)
          teacher_id: teacherToUse.id,
          payload: JSON.stringify({
            subjectId: subjectCode,
            sectionId: 'Section A',
            semesterId: 'BCA Semester 1',
            sessionId: sessionId,
            expiresAt: expiresAt,
            customMessage: 'Mark your attendance'
          }),
          created_at: new Date().toISOString(),
          expires_at: expiresAt
        }])
        .select()
        .single();
      
      if (qrError) {
        console.log(`   ⚠️  Failed to create QR code: ${qrError.message}`);
      } else {
        console.log(`   ✅ Created QR code for ${subjectCode}`);
        createdQRCodes.push(qrCode);
      }
    }
    
    // Create realistic attendance records
    console.log('\n📋 Creating attendance records...\n');
    
    let recordsCreated = 0;
    const statuses = ['present', 'present', 'present', 'present', 'present', 'late', 'absent']; // Weighted distribution
    
    // Create records for the last week
    for (let day = 0; day < 7; day++) {
      const recordDate = new Date();
      recordDate.setDate(recordDate.getDate() - day);
      
      // Skip weekends
      if (recordDate.getDay() === 0 || recordDate.getDay() === 6) continue;
      
      for (const qrCode of createdQRCodes) {
        // Randomly select 70-90% of students
        const attendanceRate = 0.7 + Math.random() * 0.2;
        const studentsToAttend = students.slice(0, Math.floor(students.length * attendanceRate));
        
        for (const student of studentsToAttend) {
          const status = statuses[Math.floor(Math.random() * statuses.length)];
          
          const { error: attendanceError } = await supabase
            .from('attendance_records')
            .insert([{
              student_id: student.id,
              time_slot_id: qrCode.time_slot_id,
              date: recordDate.toISOString().split('T')[0],
              status: status,
              qr_code_id: qrCode.id,
              created_at: new Date(recordDate.getTime() + Math.random() * 8 * 60 * 60 * 1000).toISOString() // Random time during day
            }]);
          
          if (!attendanceError) {
            recordsCreated++;
          }
        }
      }
    }
    
    console.log(`\n✅ Successfully created ${recordsCreated} attendance records!`);
    
    // Final verification
    console.log('\n🔍 Final verification...\n');
    const { count: finalUsers } = await supabase.from('users').select('*', { count: 'exact', head: true });
    const { count: finalAttendance } = await supabase.from('attendance_records').select('*', { count: 'exact', head: true });
    const { count: finalQR } = await supabase.from('qr_codes').select('*', { count: 'exact', head: true });
    const { count: finalTimeSlots } = await supabase.from('time_slots').select('*', { count: 'exact', head: true });
    
    console.log(`📊 Final database state:`);
    console.log(`   Users: ${finalUsers}`);
    console.log(`   Time Slots: ${finalTimeSlots}`);
    console.log(`   QR Codes: ${finalQR}`);
    console.log(`   Attendance Records: ${finalAttendance}`);
    
    console.log('\n🎯 Quick Data Population Complete!');
    console.log('\n📋 Summary:');
    console.log(`   - Students: ${students.length} (including newly created)`);
    console.log(`   - Teacher: ${teacherToUse.name}`);
    console.log(`   - Time Slots: ${finalTimeSlots}`);
    console.log(`   - QR Codes: ${finalQR}`);
    console.log(`   - Attendance Records: ${finalAttendance}`);
    
    console.log('\n💡 The system now has:');
    console.log('   - Real student accounts with proper authentication');
    console.log('   - Teacher account for QR code generation');
    console.log('   - Time slots for scheduling');
    console.log('   - QR codes that link to time slots');
    console.log('   - Realistic attendance records with varied statuses');
    console.log('   - Data spanning multiple days with realistic patterns');
    
    console.log('\n🚀 Ready to test:');
    console.log('   1. Log in as teacher to generate new QR codes');
    console.log('   2. Log in as student to scan QR codes');
    console.log('   3. View real-time attendance on teacher dashboard');
    console.log('   4. Export attendance data to Excel');
    
  } catch (error) {
    console.error('❌ Error during quick population:', error.message);
  }
}

// Run the quick population
quickPopulate();