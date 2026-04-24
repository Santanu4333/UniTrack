const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './.env.local' });

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables in .env.local');
  process.exit(1);
}

console.log('🌱 Populating Real Student Attendance Data...\n');

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Simplified realistic student data with valid emails
const realisticStudents = [
  { name: 'Alice Johnson', email: 'alice.johnson@example.com', studentId: 'STU001', section: 'Section A', semester: 'BCA Semester 1' },
  { name: 'Bob Williams', email: 'bob.williams@example.com', studentId: 'STU002', section: 'Section A', semester: 'BCA Semester 1' },
  { name: 'Carol Brown', email: 'carol.brown@example.com', studentId: 'STU003', section: 'Section B', semester: 'BCA Semester 1' },
  { name: 'David Davis', email: 'david.davis@example.com', studentId: 'STU004', section: 'Section A', semester: 'BCA Semester 2' },
  { name: 'Eve Miller', email: 'eve.miller@example.com', studentId: 'STU005', section: 'Section A', semester: 'MCA Semester 1' }
];

// Realistic subjects
const realisticSubjects = [
  { name: 'Programming in C', code: 'BCA-101' },
  { name: 'Digital Electronics', code: 'BCA-102' },
  { name: 'Data Structures', code: 'BCA-201' },
  { name: 'Database Management Systems', code: 'BCA-202' },
  { name: 'Advanced Java', code: 'MCA-101' }
];

// Realistic time slots
const realisticTimeSlots = [
  { day: 'Monday', startTime: '09:00:00', endTime: '10:00:00' },
  { day: 'Tuesday', startTime: '09:00:00', endTime: '10:00:00' },
  { day: 'Wednesday', startTime: '11:00:00', endTime: '12:00:00' },
  { day: 'Thursday', startTime: '14:00:00', endTime: '15:00:00' }
];

async function populateRealStudentData() {
  try {
    console.log('🔍 Checking current database state...\n');
    
    // Check existing data
    const { count: userCount } = await supabase.from('users').select('*', { count: 'exact', head: true });
    const { count: attendanceCount } = await supabase.from('attendance_records').select('*', { count: 'exact', head: true });
    const { count: qrCodeCount } = await supabase.from('qr_codes').select('*', { count: 'exact', head: true });
    
    console.log(`📊 Current counts:`);
    console.log(`   Users: ${userCount}`);
    console.log(`   Attendance Records: ${attendanceCount}`);
    console.log(`   QR Codes: ${qrCodeCount}\n`);
    
    // Get existing users
    const { data: existingUsers } = await supabase.from('users').select('*');
    console.log(`👥 Found ${existingUsers.length} existing users\n`);
    
    // Use existing students or create new ones
    let availableStudents = existingUsers.filter(u => u.role === 'student');
    
    if (availableStudents.length === 0) {
      console.log('👥 Creating sample student users...\n');
      
      // Create a few sample students
      for (let i = 0; i < 3; i++) {
        const studentEmail = `student${i + 1}@example.com`;
        const studentName = `Student ${i + 1}`;
        
        // Check if student already exists
        const existing = existingUsers.find(u => u.email === studentEmail);
        if (existing) {
          availableStudents.push(existing);
          console.log(`   ✅ Using existing student: ${studentName}`);
          continue;
        }
        
        // Create new student user
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: studentEmail,
          password: 'StudentPass123!',
          options: {
            data: {
              name: studentName
            }
          }
        });
        
        if (authError) {
          console.log(`   ⚠️  Failed to create ${studentName}: ${authError.message}`);
          continue;
        }
        
        // Create user profile
        const { data: userProfile, error: profileError } = await supabase
          .from('users')
          .insert([{
            id: authData.user.id,
            email: studentEmail,
            name: studentName,
            role: 'student',
            student_id: `STU${String(i + 1).padStart(3, '0')}`,
            semester: 'BCA Semester 1',
            section: 'Section A'
          }])
          .select()
          .single();
        
        if (profileError) {
          console.log(`   ⚠️  Failed to create profile for ${studentName}: ${profileError.message}`);
        } else {
          console.log(`   ✅ Created student: ${studentName}`);
          availableStudents.push(userProfile);
        }
      }
    } else {
      console.log(`   ✅ Found ${availableStudents.length} existing students`);
    }
    
    if (availableStudents.length === 0) {
      console.log('   ❌ No students available. Exiting...\n');
      return;
    }
    
    // Get existing teachers
    console.log('\n👨‍🏫 Getting teacher accounts...\n');
    let teachers = existingUsers.filter(u => u.role === 'teacher');
    
    if (teachers.length === 0) {
      console.log('   ⚠️  No teachers found. Using admin as teacher...\n');
      const adminUser = existingUsers.find(u => u.role === 'admin');
      if (adminUser) {
        teachers = [adminUser];
        console.log('   ✅ Using admin user as teacher');
      }
    } else {
      console.log(`   ✅ Found ${teachers.length} teacher(s)`);
    }
    
    if (teachers.length === 0) {
      console.log('   ❌ No teachers available. Exiting...\n');
      return;
    }
    
    // Create realistic QR codes and attendance records
    console.log('\n📱 Generating realistic QR codes and attendance records...\n');
    
    const statuses = ['present', 'absent', 'late'];
    let totalRecordsCreated = 0;
    const createdQRCodes = [];
    
    // Generate data for the last 14 days (more manageable)
    for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
      const currentDate = new Date();
      currentDate.setDate(currentDate.getDate() - dayOffset);
      
      // Skip weekends
      const dayOfWeek = currentDate.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) continue;
      
      // Create 1-2 QR codes per day
      const qrCodesToCreate = 1 + Math.floor(Math.random() * 2);
      
      for (let i = 0; i < qrCodesToCreate; i++) {
        const teacher = teachers[Math.floor(Math.random() * teachers.length)];
        const subject = realisticSubjects[Math.floor(Math.random() * realisticSubjects.length)];
        const timeSlot = realisticTimeSlots[Math.floor(Math.random() * realisticTimeSlots.length)];
        
        // Create QR code
        const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const expiresAt = new Date(currentDate.getTime() + 3600000).toISOString();
        
        const { data: qrCode, error: qrError } = await supabase
          .from('qr_codes')
          .insert([{
            time_slot_id: sessionId,
            teacher_id: teacher.id,
            payload: JSON.stringify({
              subjectId: subject.code,
              sectionId: 'Section A',
              semesterId: 'BCA Semester 1',
              sessionId: sessionId,
              expiresAt: expiresAt,
              customMessage: 'Mark your attendance'
            }),
            created_at: currentDate.toISOString(),
            expires_at: expiresAt
          }])
          .select()
          .single();
        
        if (qrError) {
          console.log(`   ⚠️  Failed to create QR code: ${qrError.message}`);
          continue;
        }
        
        createdQRCodes.push(qrCode);
        console.log(`   ✅ Created QR code for ${subject.name} on ${currentDate.toDateString()}`);
        
        // Create attendance records for 70-90% of students
        const attendanceRate = 0.7 + Math.random() * 0.2; // 70-90%
        const studentsToAttend = availableStudents.slice(0, Math.floor(availableStudents.length * attendanceRate));
        
        for (const student of studentsToAttend) {
          // Determine status with realistic distribution
          const statusRoll = Math.random();
          let finalStatus = 'present';
          if (statusRoll < 0.12) finalStatus = 'late';  // 12% late
          if (statusRoll < 0.05) finalStatus = 'absent'; // 5% absent
          
          const { error: attendanceError } = await supabase
            .from('attendance_records')
            .insert([{
              student_id: student.id,
              time_slot_id: sessionId,
              date: currentDate.toISOString().split('T')[0],
              status: finalStatus,
              qr_code_id: qrCode.id,
              created_at: new Date(currentDate.getTime() + Math.random() * 3600000).toISOString()
            }]);
          
          if (!attendanceError) {
            totalRecordsCreated++;
          }
        }
      }
    }
    
    console.log(`\n✅ Successfully created ${totalRecordsCreated} attendance records!`);
    
    // Final verification
    console.log('\n🔍 Final verification...\n');
    const { count: finalUserCount } = await supabase.from('users').select('*', { count: 'exact', head: true });
    const { count: finalAttendanceCount } = await supabase.from('attendance_records').select('*', { count: 'exact', head: true });
    const { count: finalQrCodeCount } = await supabase.from('qr_codes').select('*', { count: 'exact', head: true });
    
    console.log(`📊 Final counts:`);
    console.log(`   Total Users: ${finalUserCount}`);
    console.log(`   Total Attendance Records: ${finalAttendanceCount}`);
    console.log(`   Total QR Codes: ${finalQrCodeCount}`);
    
    console.log('\n🎯 Real Student Data Population Complete!');
    console.log('\n📋 Summary:');
    console.log(`   - Used/created ${availableStudents.length} student accounts`);
    console.log(`   - Generated realistic attendance data for 14 days`);
    console.log(`   - Created ${totalRecordsCreated} attendance records`);
    console.log(`   - Applied realistic attendance patterns (70-90% attendance rate)`);
    console.log(`   - Included varied statuses (present, late, absent)`);
    
    console.log('\n💡 The system now has realistic student data that:');
    console.log('   - Shows attendance trends over time');
    console.log('   - Demonstrates realistic attendance rates');
    console.log('   - Includes proper student-teacher relationships');
    console.log('   - Reflects real-world classroom scenarios');
    
  } catch (error) {
    console.error('❌ Error during population:', error.message);
  }
}

// Run the population script
populateRealStudentData();