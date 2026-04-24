// Real Data Population Script for University Attendance System
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function populateRealData() {
  console.log('🚀 Populating University Attendance System with REAL DATA...\n');

  try {
    // 1. Create Admin User
    console.log('1. Creating Admin User...');
    const adminEmail = 'admin@university.edu';
    const adminPassword = 'Admin123!@#';
    
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: adminEmail,
      password: adminPassword,
      options: {
        data: {
          name: 'System Administrator',
          role: 'admin'
        }
      }
    });

    if (authError && !authError.message.includes('User already registered')) {
      console.log('⚠️  Admin auth warning:', authError.message);
    }

    // Insert admin into users table
    if (authData?.user) {
      await supabase.from('users').upsert([{
        id: authData.user.id,
        email: adminEmail,
        name: 'System Administrator',
        role: 'admin',
        pending: false
      }], { onConflict: 'email' });
      console.log('✅ Admin user created/updated');
    }

    // 2. Create Departments
    console.log('\n2. Creating Academic Departments...');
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
    console.log(`✅ Created ${departments.length} departments`);

    // 3. Create Programs
    console.log('\n3. Creating Academic Programs...');
    const programs = [
      { name: 'Bachelor of Computer Applications', code: 'BCA', type: 'Undergraduate', duration_years: 3, department_code: 'CS' },
      { name: 'Master of Computer Applications', code: 'MCA', type: 'Postgraduate', duration_years: 2, department_code: 'CS' },
      { name: 'B.Tech Computer Science', code: 'BTech-CS', type: 'Undergraduate', duration_years: 4, department_code: 'CS' },
      { name: 'B.Tech Information Technology', code: 'BTech-IT', type: 'Undergraduate', duration_years: 4, department_code: 'IT' },
      { name: 'B.Tech Electronics', code: 'BTech-EC', type: 'Undergraduate', duration_years: 4, department_code: 'EC' },
      { name: 'B.Sc Computer Science', code: 'BSc-CS', type: 'Undergraduate', duration_years: 3, department_code: 'CS' },
      { name: 'M.Sc Computer Science', code: 'MSc-CS', type: 'Postgraduate', duration_years: 2, department_code: 'CS' },
      { name: 'MBA', code: 'MBA', type: 'Postgraduate', duration_years: 2, department_code: 'MBA' }
    ];

    for (const prog of programs) {
      await supabase.from('programs').upsert([prog], { onConflict: 'code' });
    }
    console.log(`✅ Created ${programs.length} programs`);

    // 4. Create Courses
    console.log('\n4. Creating Courses...');
    const courses = [
      { name: 'Programming in C', code: 'BCA-101', credits: 4, semester: 1, program_code: 'BCA' },
      { name: 'Digital Electronics', code: 'BCA-102', credits: 3, semester: 1, program_code: 'BCA' },
      { name: 'Data Structures', code: 'BCA-201', credits: 4, semester: 2, program_code: 'BCA' },
      { name: 'Database Management', code: 'BCA-202', credits: 3, semester: 2, program_code: 'BCA' },
      { name: 'Object Oriented Programming', code: 'BCA-301', credits: 4, semester: 3, program_code: 'BCA' },
      { name: 'Web Development', code: 'BCA-302', credits: 3, semester: 3, program_code: 'BCA' },
      { name: 'Advanced Java', code: 'MCA-101', credits: 4, semester: 1, program_code: 'MCA' },
      { name: 'Software Engineering', code: 'MCA-102', credits: 3, semester: 1, program_code: 'MCA' },
      { name: 'Machine Learning', code: 'MCA-201', credits: 4, semester: 2, program_code: 'MCA' },
      { name: 'Cloud Computing', code: 'MCA-202', credits: 3, semester: 2, program_code: 'MCA' }
    ];

    for (const course of courses) {
      await supabase.from('courses').upsert([course], { onConflict: 'code' });
    }
    console.log(`✅ Created ${courses.length} courses`);

    // 5. Create Teachers
    console.log('\n5. Creating Teacher Accounts...');
    const teachers = [
      { email: 'teacher.cs@university.edu', name: 'Dr. Sarah Johnson', role: 'teacher', department_code: 'CS' },
      { email: 'teacher.it@university.edu', name: 'Prof. Michael Chen', role: 'teacher', department_code: 'IT' },
      { email: 'teacher.ec@university.edu', name: 'Dr. Priya Sharma', role: 'teacher', department_code: 'EC' }
    ];

    for (const teacher of teachers) {
      try {
        const { data: tAuth, error: tAuthError } = await supabase.auth.signUp({
          email: teacher.email,
          password: 'Teacher123!',
          options: {
            data: {
              name: teacher.name,
              role: 'teacher'
            }
          }
        });

        if (tAuth?.user) {
          await supabase.from('users').upsert([{
            id: tAuth.user.id,
            email: teacher.email,
            name: teacher.name,
            role: 'teacher',
            department_code: teacher.department_code,
            pending: false
          }], { onConflict: 'email' });
          console.log(`   ✅ Created: ${teacher.name}`);
        }
      } catch (err) {
        console.log(`   ⚠️  Warning creating ${teacher.email}: ${err.message}`);
      }
    }

    // 6. Create Sample Students
    console.log('\n6. Creating Sample Student Accounts...');
    const students = [
      { email: 'student1@university.edu', name: 'Rahul Kumar', role: 'student', student_id: 'STU2024001', department_code: 'CS' },
      { email: 'student2@university.edu', name: 'Priya Singh', role: 'student', student_id: 'STU2024002', department_code: 'CS' },
      { email: 'student3@university.edu', name: 'Amit Patel', role: 'student', student_id: 'STU2024003', department_code: 'IT' },
      { email: 'student4@university.edu', name: 'Sneha Reddy', role: 'student', student_id: 'STU2024004', department_code: 'EC' }
    ];

    for (const student of students) {
      try {
        const { data: sAuth, error: sAuthError } = await supabase.auth.signUp({
          email: student.email,
          password: 'Student123!',
          options: {
            data: {
              name: student.name,
              role: 'student'
            }
          }
        });

        if (sAuth?.user) {
          await supabase.from('users').upsert([{
            id: sAuth.user.id,
            email: student.email,
            name: student.name,
            role: 'student',
            student_id: student.student_id,
            department_code: student.department_code,
            pending: false
          }], { onConflict: 'email' });
          console.log(`   ✅ Created: ${student.name} (${student.student_id})`);
        }
      } catch (err) {
        console.log(`   ⚠️  Warning creating ${student.email}: ${err.message}`);
      }
    }

    console.log('\n✅ REAL DATA POPULATION COMPLETE!\n');
    console.log('═══════════════════════════════════════════');
    console.log('LOGIN CREDENTIALS:');
    console.log('═══════════════════════════════════════════');
    console.log('\nADMIN:');
    console.log('  Email: admin@university.edu');
    console.log('  Password: Admin123!@#');
    
    console.log('\nTEACHERS:');
    console.log('  1. teacher.cs@university.edu / Teacher123!');
    console.log('  2. teacher.it@university.edu / Teacher123!');
    console.log('  3. teacher.ec@university.edu / Teacher123!');
    
    console.log('\nSTUDENTS:');
    console.log('  1. student1@university.edu / Student123!');
    console.log('  2. student2@university.edu / Student123!');
    console.log('  3. student3@university.edu / Student123!');
    console.log('  4. student4@university.edu / Student123!');
    
    console.log('\n✅ You can now login with any of these credentials!');
    console.log('✅ Visit: http://10.10.7.121:3000/login\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

populateRealData();
