// Enhanced setup for real data working system
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function setupWorkingSystem() {
  console.log('🚀 Setting up University Attendance System with real data...\n');

  try {
    // Test database connection
    console.log('1. Testing database connection...');
    const { data: test, error: testError } = await supabase
      .from('users')
      .select('count', { count: 'exact', head: true });
    
    if (testError) {
      console.log('❌ Database connection failed:', testError.message);
      process.exit(1);
    }
    console.log('✅ Database connected successfully');

    // 2. Populate academic data
    console.log('2. Populating academic data...');
    
    // Insert semesters
    const semesters = [
      { 
        name: 'BCA Semester 1', 
        start_date: new Date('2023-09-01'), 
        end_date: new Date('2024-05-31'), 
        is_active: true 
      },
      { 
        name: 'BCA Semester 2', 
        start_date: new Date('2023-09-01'), 
        end_date: new Date('2024-05-31'), 
        is_active: true 
      },
      { 
        name: 'BCA Semester 3', 
        start_date: new Date('2023-09-01'), 
        end_date: new Date('2024-05-31'), 
        is_active: true 
      },
      { 
        name: 'MCA Semester 1', 
        start_date: new Date('2023-09-01'), 
        end_date: new Date('2024-05-31'), 
        is_active: true 
      },
      { 
        name: 'MCA Semester 2', 
        start_date: new Date('2023-09-01'), 
        end_date: new Date('2024-05-31'), 
        is_active: true 
      }
    ];

    // Insert with upsert to avoid duplicates
    for (const semester of semesters) {
      const { error } = await supabase
        .from('semesters')
        .upsert([semester], { onConflict: 'name' });
      if (error) console.log(`Semester warning: ${error.message}`);
    }

    // Insert sections
    const { data: semestersData } = await supabase.from('semesters').select('*');
    
    const sections = [
      { name: 'Section A', semester_id: semestersData[0].id, capacity: 60 },
      { name: 'Section B', semester_id: semestersData[0].id, capacity: 60 },
      { name: 'Section A', semester_id: semestersData[1].id, capacity: 60 },
      { name: 'Section B', semester_id: semestersData[1].id, capacity: 60 },
      { name: 'Section A', semester_id: semestersData[3].id, capacity: 60 }
    ];

    for (const section of sections) {
      const { error } = await supabase
        .from('sections')
        .upsert([section], { onConflict: 'name,semester_id' });
      if (error) console.log(`Section warning: ${error.message}`);
    }

    // Insert subjects
    const subjects = [
      { name: 'Programming in C', code: 'BCA-101', semester_id: semestersData[0].id, credits: 4 },
      { name: 'Digital Electronics', code: 'BCA-102', semester_id: semestersData[0].id, credits: 3 },
      { name: 'Data Structures', code: 'BCA-201', semester_id: semestersData[1].id, credits: 4 },
      { name: 'Database Management Systems', code: 'BCA-202', semester_id: semestersData[1].id, credits: 3 },
      { name: 'Advanced Java', code: 'MCA-101', semester_id: semestersData[3].id, credits: 4 }
    ];

    for (const subject of subjects) {
      const { error } = await supabase
        .from('subjects')
        .upsert([subject], { onConflict: 'code' });
      if (error) console.log(`Subject warning: ${error.message}`);
    }

    console.log('✅ Academic data populated');

    // 3. Create sample users
    console.log('3. Creating sample users...');
    
    // Sample teacher
    const teacherEmail = 'teacher@university.edu';
    const teacherPassword = 'TeacherPass123!';
    
    const { data: teacherAuth, error: teacherError } = await supabase.auth.signUp({
      email: teacherEmail,
      password: teacherPassword,
      options: {
        data: {
          name: 'Dr. John Smith',
          role: 'teacher',
          employee_id: 'EMP001',
          department: 'Computer Science'
        }
      }
    });

    if (teacherError && !teacherError.message.includes('already registered')) {
      console.log('Teacher creation warning:', teacherError.message);
    } else if (teacherAuth?.user) {
      // Insert teacher profile
      await supabase.from('users').upsert([{
        id: teacherAuth.user.id,
        email: teacherEmail,
        name: 'Dr. John Smith',
        role: 'teacher',
        employee_id: 'EMP001',
        department: 'Computer Science'
      }], { onConflict: 'id' });
      console.log('✅ Sample teacher created');
    }

    // Sample student
    const studentEmail = 'student@university.edu';
    const studentPassword = 'StudentPass123!';
    
    const { data: studentAuth, error: studentError } = await supabase.auth.signUp({
      email: studentEmail,
      password: studentPassword,
      options: {
        data: {
          name: 'Alice Johnson',
          role: 'student',
          student_id: 'STU001',
          semester: 'BCA Semester 1',
          section: 'Section A'
        }
      }
    });

    if (studentError && !studentError.message.includes('already registered')) {
      console.log('Student creation warning:', studentError.message);
    } else if (studentAuth?.user) {
      // Insert student profile
      await supabase.from('users').upsert([{
        id: studentAuth.user.id,
        email: studentEmail,
        name: 'Alice Johnson',
        role: 'student',
        student_id: 'STU001',
        semester: 'BCA Semester 1',
        section: 'Section A'
      }], { onConflict: 'id' });
      console.log('✅ Sample student created');
    }

    // 4. Verify data
    console.log('4. Verifying data...');
    
    const { data: usersCount } = await supabase.from('users').select('count', { count: 'exact', head: true });
    const { data: semestersCount } = await supabase.from('semesters').select('count', { count: 'exact', head: true });
    const { data: subjectsCount } = await supabase.from('subjects').select('count', { count: 'exact', head: true });
    const { data: sectionsCount } = await supabase.from('sections').select('count', { count: 'exact', head: true });

    console.log(`📊 Data Summary:`);
    console.log(`   Users: ${usersCount?.[0]?.count || 0}`);
    console.log(`   Semesters: ${semestersCount?.[0]?.count || 0}`);
    console.log(`   Subjects: ${subjectsCount?.[0]?.count || 0}`);
    console.log(`   Sections: ${sectionsCount?.[0]?.count || 0}`);

    console.log('\n🎉 System setup completed successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('Admin (if exists): admin@university.edu / AdminPass123!');
    console.log(`Teacher: ${teacherEmail} / ${teacherPassword}`);
    console.log(`Student: ${studentEmail} / ${studentPassword}`);
    console.log('\n🌐 Access your application at: http://localhost:3000');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

setupWorkingSystem();