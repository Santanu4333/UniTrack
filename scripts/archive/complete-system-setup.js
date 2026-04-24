// Complete System Setup - Real Production Data
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function completeSystemSetup() {
  console.log('🚀 COMPLETE SYSTEM SETUP WITH REAL DATA\n');
  console.log('═══════════════════════════════════════════════════\n');

  // STEP 1: Create Admin User
  console.log('1️⃣  Creating Admin Account...');
  try {
    const { data: existingSession } = await supabase.auth.signInWithPassword({
      email: 'admin@university.edu',
      password: 'Admin123!@#'
    });
    
    if (existingSession?.user) {
      console.log('   ✅ Admin already exists');
    } else {
      const { data: adminAuth, error: adminError } = await supabase.auth.signUp({
        email: 'admin@university.edu',
        password: 'Admin123!@#',
        options: {
          data: { name: 'System Administrator', role: 'admin' }
        }
      });

      if (adminError && !adminError.message.includes('User already registered')) {
        throw adminError;
      }

      if (adminAuth?.user) {
        await supabase.from('users').upsert([{
          id: adminAuth.user.id,
          email: 'admin@university.edu',
          name: 'System Administrator',
          role: 'admin',
          pending: false
        }], { onConflict: 'email' });
        console.log('   ✅ Admin created successfully');
      }
    }
  } catch (error) {
    console.log(`   ⚠️  Admin warning: ${error.message}`);
  }

  // STEP 2: Create Teachers
  console.log('\n2️⃣  Creating Teacher Accounts...');
  const teachers = [
    { email: 'teacher.cs@university.edu', name: 'Dr. Sarah Johnson', department: 'Computer Science' },
    { email: 'teacher.it@university.edu', name: 'Prof. Michael Chen', department: 'Information Technology' },
    { email: 'teacher.ec@university.edu', name: 'Dr. Priya Sharma', department: 'Electronics & Communication' }
  ];

  for (const teacher of teachers) {
    try {
      const { data: tAuth } = await supabase.auth.signUp({
        email: teacher.email,
        password: 'Teacher123!',
        options: {
          data: { name: teacher.name, role: 'teacher' }
        }
      });

      if (tAuth?.user) {
        await supabase.from('users').upsert([{
          id: tAuth.user.id,
          email: teacher.email,
          name: teacher.name,
          role: 'teacher',
          department: teacher.department,
          employee_id: `EMP${Math.floor(Math.random() * 1000)}`,
          pending: false
        }], { onConflict: 'email' });
        console.log(`   ✅ Created: ${teacher.name}`);
      }
    } catch (error) {
      console.log(`   ⚠️  Warning for ${teacher.email}: ${error.message}`);
    }
  }

  // STEP 3: Create Students
  console.log('\n3️⃣  Creating Student Accounts...');
  const students = [
    { email: 'student1@university.edu', name: 'Rahul Kumar', student_id: 'STU2024001', semester: '1', section: 'A' },
    { email: 'student2@university.edu', name: 'Priya Singh', student_id: 'STU2024002', semester: '2', section: 'B' },
    { email: 'student3@university.edu', name: 'Amit Patel', student_id: 'STU2024003', semester: '1', section: 'A' },
    { email: 'student4@university.edu', name: 'Sneha Reddy', student_id: 'STU2024004', semester: '3', section: 'C' }
  ];

  for (const student of students) {
    try {
      const { data: sAuth } = await supabase.auth.signUp({
        email: student.email,
        password: 'Student123!',
        options: {
          data: { name: student.name, role: 'student' }
        }
      });

      if (sAuth?.user) {
        await supabase.from('users').upsert([{
          id: sAuth.user.id,
          email: student.email,
          name: student.name,
          role: 'student',
          student_id: student.student_id,
          semester: student.semester,
          section: student.section,
          pending: false
        }], { onConflict: 'email' });
        console.log(`   ✅ Created: ${student.name} (${student.student_id})`);
      }
    } catch (error) {
      console.log(`   ⚠️  Warning for ${student.email}: ${error.message}`);
    }
  }

  // STEP 4: Populate Academic Data
  console.log('\n4️⃣  Populating Academic Structure...');

  // Departments
  const departments = [
    { name: 'Computer Science', code: 'CS' },
    { name: 'Information Technology', code: 'IT' },
    { name: 'Electronics & Communication', code: 'EC' },
    { name: 'Mechanical Engineering', code: 'ME' },
    { name: 'Civil Engineering', code: 'CE' },
    { name: 'Electrical Engineering', code: 'EE' },
    { name: 'Mathematics', code: 'MATH' },
    { name: 'Physics', code: 'PHY' },
    { name: 'Chemistry', code: 'CHEM' },
    { name: 'Business Administration', code: 'MBA' }
  ];

  for (const dept of departments) {
    await supabase.from('departments').upsert([dept], { onConflict: 'code' });
  }
  console.log(`   ✅ ${departments.length} Departments created`);

  // Programs
  const programs = [
    { name: 'Bachelor of Computer Applications', code: 'BCA', type: 'Undergraduate', duration_years: 3 },
    { name: 'Master of Computer Applications', code: 'MCA', type: 'Postgraduate', duration_years: 2 },
    { name: 'B.Tech Computer Science', code: 'BTech-CS', type: 'Undergraduate', duration_years: 4 },
    { name: 'B.Tech Information Technology', code: 'BTech-IT', type: 'Undergraduate', duration_years: 4 },
    { name: 'B.Tech Electronics', code: 'BTech-EC', type: 'Undergraduate', duration_years: 4 },
    { name: 'B.Sc Computer Science', code: 'BSc-CS', type: 'Undergraduate', duration_years: 3 },
    { name: 'M.Sc Computer Science', code: 'MSc-CS', type: 'Postgraduate', duration_years: 2 },
    { name: 'MBA', code: 'MBA', type: 'Postgraduate', duration_years: 2 }
  ];

  for (const prog of programs) {
    await supabase.from('programs').upsert([prog], { onConflict: 'code' });
  }
  console.log(`   ✅ ${programs.length} Programs created`);

  // Courses
  const courses = [
    { name: 'Programming in C', code: 'BCA-101', credits: 4 },
    { name: 'Digital Electronics', code: 'BCA-102', credits: 3 },
    { name: 'Data Structures', code: 'BCA-201', credits: 4 },
    { name: 'Database Management', code: 'BCA-202', credits: 3 },
    { name: 'Object Oriented Programming', code: 'BCA-301', credits: 4 },
    { name: 'Web Development', code: 'BCA-302', credits: 3 },
    { name: 'Advanced Java', code: 'MCA-101', credits: 4 },
    { name: 'Software Engineering', code: 'MCA-102', credits: 3 },
    { name: 'Machine Learning', code: 'MCA-201', credits: 4 },
    { name: 'Cloud Computing', code: 'MCA-202', credits: 3 }
  ];

  for (const course of courses) {
    await supabase.from('courses').upsert([course], { onConflict: 'code' });
  }
  console.log(`   ✅ ${courses.length} Courses created`);

  // Final Summary
  console.log('\n═══════════════════════════════════════════════════');
  console.log('✅ SETUP COMPLETE!\n');
  console.log('LOGIN CREDENTIALS:\n');
  console.log('ADMIN:');
  console.log('  Email: admin@university.edu');
  console.log('  Password: Admin123!@#');
  console.log('  Dashboard: /admin/dashboard\n');
  
  console.log('TEACHERS:');
  teachers.forEach(t => {
    console.log(`  ${t.email} / Teacher123!`);
  });
  console.log('  Dashboard: /teacher/dashboard\n');
  
  console.log('STUDENTS:');
  students.forEach(s => {
    console.log(`  ${s.email} / Student123!`);
  });
  console.log('  Dashboard: /student/dashboard\n');
  
  console.log('🌐 URL: http://10.10.7.121:3000');
  console.log('═══════════════════════════════════════════════════\n');
}

completeSystemSetup();
