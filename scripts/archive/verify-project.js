import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

function printSection(title) {
  console.log(`\n${title}`);
}

async function verifyProject() {
  console.log('UNIVERSITY ATTENDANCE SYSTEM - COMPREHENSIVE VERIFICATION\n');
  console.log('='.repeat(60));

  let allTestsPassed = true;

  printSection('1. Testing Database Connection...');
  try {
    const { count, error } = await supabase.from('users').select('*', { count: 'exact', head: true });
    if (error) {
      console.log('FAIL Database connection failed:', error.message);
      allTestsPassed = false;
    } else {
      console.log(`PASS Database connection successful (${count ?? 0} users visible to verifier)`);
    }
  } catch (err) {
    console.log('FAIL Database connection error:', err.message);
    allTestsPassed = false;
  }

  printSection('2. Checking Required Database Tables...');
  const requiredTables = ['users', 'semesters', 'sections', 'subjects', 'time_slots', 'attendance_records', 'qr_codes'];

  for (const table of requiredTables) {
    try {
      const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
      if (error) {
        console.log(`FAIL Table ${table}: NOT ACCESSIBLE - ${error.message}`);
        allTestsPassed = false;
      } else {
        console.log(`PASS Table ${table}: Accessible (${count ?? 0} rows counted)`);
      }
    } catch (err) {
      console.log(`FAIL Table ${table}: ERROR - ${err.message}`);
      allTestsPassed = false;
    }
  }

  printSection('3. Checking Academic Data...');
  try {
    const { data: subjects, error: subjectsError } = await supabase.from('subjects').select('*').limit(3);
    if (subjectsError) {
      console.log('FAIL Subjects data not accessible:', subjectsError.message);
      allTestsPassed = false;
    } else {
      console.log(`PASS Subjects available: ${subjects?.length || 0} sample records found`);
    }

    const { data: semesters, error: semestersError } = await supabase.from('semesters').select('*').limit(3);
    if (semestersError) {
      console.log('FAIL Semesters data not accessible:', semestersError.message);
      allTestsPassed = false;
    } else {
      console.log(`PASS Semesters available: ${semesters?.length || 0} sample records found`);
    }
  } catch (err) {
    console.log('FAIL Academic data error:', err.message);
    allTestsPassed = false;
  }

  printSection('4. Checking Attendance Flow References...');
  try {
    const { data: timeSlot, error: timeSlotError } = await supabase
      .from('time_slots')
      .select('id, subject_id, section_id, teacher_id')
      .limit(1)
      .maybeSingle();

    if (timeSlotError) {
      console.log('FAIL Time slot lookup failed:', timeSlotError.message);
      allTestsPassed = false;
    } else if (!timeSlot) {
      console.log('FAIL No time_slots records exist. Teachers cannot generate working QR sessions yet.');
      allTestsPassed = false;
    } else {
      console.log(`PASS Time slot available for QR sessions: ${timeSlot.id}`);
    }
  } catch (err) {
    console.log('FAIL Attendance flow reference check failed:', err.message);
    allTestsPassed = false;
  }

  try {
    const { data: student, error: studentError } = await supabase
      .from('users')
      .select('id, student_id')
      .eq('role', 'student')
      .limit(1)
      .maybeSingle();

    if (studentError) {
      console.log('FAIL Student lookup failed:', studentError.message);
      allTestsPassed = false;
    } else if (!student) {
      console.log('FAIL No student users exist. Attendance scans cannot be recorded yet.');
      allTestsPassed = false;
    } else {
      console.log(`PASS Student available for attendance flow: ${student.student_id ?? student.id}`);
    }
  } catch (err) {
    console.log('FAIL Student integrity check failed:', err.message);
    allTestsPassed = false;
  }

  try {
    const { data: teacher, error: teacherError } = await supabase
      .from('users')
      .select('id, employee_id')
      .eq('role', 'teacher')
      .limit(1)
      .maybeSingle();

    if (teacherError) {
      console.log('FAIL Teacher lookup failed:', teacherError.message);
      allTestsPassed = false;
    } else if (!teacher) {
      console.log('FAIL No teacher users exist. QR generation cannot work yet.');
      allTestsPassed = false;
    } else {
      console.log(`PASS Teacher available for QR generation: ${teacher.employee_id ?? teacher.id}`);
    }
  } catch (err) {
    console.log('FAIL Teacher integrity check failed:', err.message);
    allTestsPassed = false;
  }

  printSection('5. Checking Project File Structure...');
  const requiredFiles = [
    'src/app/student/attendance/page.tsx',
    'src/app/teacher/qr-generator/page.tsx',
    'src/app/teacher/dashboard/page.tsx',
    'src/services/academicService.ts',
    'src/lib/supabaseClient.ts',
    '.env.local',
  ];

  for (const file of requiredFiles) {
    try {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        console.log(`PASS ${file}: EXISTS`);
      } else {
        console.log(`FAIL ${file}: MISSING`);
        allTestsPassed = false;
      }
    } catch (err) {
      console.log(`FAIL ${file}: ERROR - ${err.message}`);
      allTestsPassed = false;
    }
  }

  printSection('6. Checking Environment Configuration...');
  const requiredEnvVars = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'];

  for (const envVar of requiredEnvVars) {
    if (process.env[envVar]) {
      console.log(`PASS ${envVar}: CONFIGURED`);
    } else {
      console.log(`FAIL ${envVar}: MISSING`);
      allTestsPassed = false;
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('PROJECT VERIFICATION SUMMARY');
  console.log('='.repeat(60));

  if (allTestsPassed) {
    console.log('ALL CRITICAL COMPONENTS ARE WORKING PROPERLY');
  } else {
    console.log('SOME COMPONENTS NEED ATTENTION');
    console.log('Please check the errors above and address them.');
  }

  console.log('\n' + '='.repeat(60));
}

verifyProject().catch((error) => {
  console.error('Verification failed unexpectedly:', error);
  process.exit(1);
});
