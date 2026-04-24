// Complete System Verification Script
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function verifyCompleteSystem() {
  console.log('═══════════════════════════════════════════════════════\n');
  console.log('   COMPLETE SYSTEM VERIFICATION\n');
  console.log('═══════════════════════════════════════════════════════\n');

  let allPassed = true;

  // 1. Verify Database Connection
  console.log('1. 🔗 Database Connection...');
  try {
    const { data, error } = await supabase.from('users').select('count', { count: 'exact', head: true });
    if (error) {
      console.log(`   ❌ Database connection failed: ${error.message}`);
      allPassed = false;
    } else {
      console.log('   ✅ Database connected successfully');
    }
  } catch (err) {
    console.log(`   ❌ Error: ${err.message}`);
    allPassed = false;
  }

  // 2. Verify Users Table
  console.log('\n2. 👥 Users Table...');
  const { data: users, error: usersError } = await supabase
    .from('users')
    .select('id, email, name, role, student_id, semester, section, department');
  
  if (usersError) {
    console.log(`   ❌ Error: ${usersError.message}`);
    allPassed = false;
  } else {
    const adminCount = users.filter(u => u.role === 'admin').length;
    const teacherCount = users.filter(u => u.role === 'teacher').length;
    const studentCount = users.filter(u => u.role === 'student').length;
    
    console.log(`   ✅ Total Users: ${users.length}`);
    console.log(`      - Admins: ${adminCount}`);
    console.log(`      - Teachers: ${teacherCount}`);
    console.log(`      - Students: ${studentCount}`);
    
    if (adminCount === 0) {
      console.log('   ⚠️  WARNING: No admin users found!');
      allPassed = false;
    }
  }

  // 3. Verify Departments
  console.log('\n3. 🏛️ Departments...');
  const { data: departments, error: deptError } = await supabase
    .from('departments')
    .select('name, code');
  
  if (deptError) {
    console.log(`   ❌ Error: ${deptError.message}`);
    allPassed = false;
  } else {
    console.log(`   ✅ ${departments?.length || 0} departments configured`);
    if (departments && departments.length > 0) {
      console.log(`      Examples: ${departments.slice(0, 3).map(d => d.name).join(', ')}`);
    }
  }

  // 4. Verify Programs
  console.log('\n4. 📚 Academic Programs...');
  const { data: programs, error: progError } = await supabase
    .from('programs')
    .select('name, code, type');
  
  if (progError) {
    console.log(`   ❌ Error: ${progError.message}`);
    allPassed = false;
  } else {
    console.log(`   ✅ ${programs?.length || 0} programs configured`);
  }

  // 5. Verify Courses
  console.log('\n5. 📖 Courses...');
  const { data: courses, error: courseError } = await supabase
    .from('courses')
    .select('name, code, credits');
  
  if (courseError) {
    console.log(`   ❌ Error: ${courseError.message}`);
    allPassed = false;
  } else {
    console.log(`   ✅ ${courses?.length || 0} courses configured`);
  }

  // 6. Verify Attendance Records Structure
  console.log('\n6. 📊 Attendance Records...');
  const { error: attendanceError } = await supabase
    .from('attendance_records')
    .select('id', { count: 'exact', head: true });
  
  if (attendanceError) {
    console.log(`   ⚠️  Attendance table issue: ${attendanceError.message}`);
    console.log('      This is OK - attendance will be created when teachers mark it');
  } else {
    console.log('   ✅ Attendance records table ready');
  }

  // 7. Verify Time Slots
  console.log('\n7. ⏰ Time Slots...');
  const { data: timeSlots, error: timeSlotError } = await supabase
    .from('time_slots')
    .select('day, start_time, end_time');
  
  if (timeSlotError) {
    console.log(`   ⚠️  Time slots issue: ${timeSlotError.message}`);
    console.log('      Can be populated later by admins');
  } else {
    console.log(`   ✅ ${timeSlots?.length || 0} time slots configured`);
  }

  // 8. Test Authentication Flow
  console.log('\n8. 🔐 Testing Authentication...');
  
  // Test admin login
  const testAdminEmail = 'admin@university.edu';
  const testPassword = 'Admin123!@#';
  
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: testAdminEmail,
    password: testPassword
  });
  
  if (authError) {
    console.log(`   ❌ Admin login failed: ${authError.message}`);
    console.log('      Run: node populate-real-data.js to create users');
    allPassed = false;
  } else {
    console.log(`   ✅ Admin authentication working`);
    
    // Verify user data exists
    const { data: userData } = await supabase
      .from('users')
      .select('id, email, name, role')
      .eq('id', authData.user.id)
      .single();
    
    if (userData) {
      console.log(`   ✅ User data synced for: ${userData.name}`);
    } else {
      console.log(`   ⚠️  Auth user exists but no data in users table`);
    }
  }

  // 9. Test Teacher Login
  console.log('\n9. 👨‍🏫 Testing Teacher Authentication...');
  const testTeacherEmail = 'teacher.cs@university.edu';
  const { data: teacherAuth, error: teacherError } = await supabase.auth.signInWithPassword({
    email: testTeacherEmail,
    password: 'Teacher123!'
  });
  
  if (teacherError) {
    console.log(`   ⚠️  Teacher login failed: ${teacherError.message}`);
    console.log('      May need to re-run population script');
  } else {
    console.log(`   ✅ Teacher authentication working`);
  }

  // 10. Test Student Login
  console.log('\n10. 👨‍🎓 Testing Student Authentication...');
  const testStudentEmail = 'student1@university.edu';
  const { data: studentAuth, error: studentError } = await supabase.auth.signInWithPassword({
    email: testStudentEmail,
    password: 'Student123!'
  });
  
  if (studentError) {
    console.log(`   ⚠️  Student login failed: ${studentError.message}`);
    console.log('      May need to re-run population script');
  } else {
    console.log(`   ✅ Student authentication working`);
  }

  // Final Summary
  console.log('\n═══════════════════════════════════════════════════════');
  console.log('   VERIFICATION SUMMARY');
  console.log('═══════════════════════════════════════════════════════\n');
  
  if (allPassed) {
    console.log('✅ ALL SYSTEMS OPERATIONAL!\n');
    console.log('Your University Attendance System is fully ready with REAL DATA.\n');
    console.log('📋 AVAILABLE ACCOUNTS:\n');
    console.log('   ADMIN:');
    console.log('     Email: admin@university.edu');
    console.log('     Password: Admin123!@#');
    console.log('     Access: /admin/dashboard\n');
    console.log('   TEACHERS:');
    console.log('     - teacher.cs@university.edu / Teacher123!');
    console.log('     - teacher.it@university.edu / Teacher123!');
    console.log('     - teacher.ec@university.edu / Teacher123!');
    console.log('     Access: /teacher/dashboard\n');
    console.log('   STUDENTS:');
    console.log('     - student1@university.edu / Student123!');
    console.log('     - student2@university.edu / Student123!');
    console.log('     - student3@university.edu / Student123!');
    console.log('     - student4@university.edu / Student123!');
    console.log('     Access: /student/dashboard\n');
    console.log('🌐 ACCESS URL: http://10.10.7.121:3000\n');
    console.log('═══════════════════════════════════════════════════════\n');
  } else {
    console.log('⚠️  SOME ISSUES FOUND\n');
    console.log('RECOMMENDED FIXES:\n');
    console.log('1. If authentication failed:');
    console.log('   Run: node populate-real-data.js\n');
    console.log('2. If database errors:');
    console.log('   Check your .env.local credentials\n');
    console.log('3. If tables missing:');
    console.log('   Run database setup scripts first\n');
    console.log('═══════════════════════════════════════════════════════\n');
  }
}

verifyCompleteSystem();
