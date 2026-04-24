// Insert Real Academic Data with Proper Dependencies
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function insertAcademicData() {
  console.log('🎓 INSERTING REAL ACADEMIC DATA\n');
  console.log('═══════════════════════════════════════════════════\n');

  // 1. Departments (no dependencies)
  console.log('1. Creating Departments...\n');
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
    const { error } = await supabase
      .from('departments')
      .upsert([dept], { onConflict: 'code' });
    
    if (error) {
      console.log(`   ⚠️  ${dept.name}: ${error.message}`);
    } else {
      console.log(`   ✅ ${dept.name} (${dept.code})`);
    }
  }

  // 2. Programs (depends on departments)
  console.log('\n2. Creating Academic Programs...\n');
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
    const { error } = await supabase
      .from('programs')
      .upsert([prog], { onConflict: 'code' });
    
    if (error) {
      console.log(`   ⚠️  ${prog.name}: ${error.message}`);
    } else {
      console.log(`   ✅ ${prog.name} (${prog.code})`);
    }
  }

  // 3. Courses (standalone - no semester dependency for now)
  console.log('\n3. Creating Courses...\n');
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
    const { error } = await supabase
      .from('courses')
      .upsert([course], { onConflict: 'code' });
    
    if (error) {
      console.log(`   ⚠️  ${course.name}: ${error.message}`);
    } else {
      console.log(`   ✅ ${course.name} (${course.code})`);
    }
  }

  // Final Summary
  console.log('\n═══════════════════════════════════════════════════');
  console.log('✅ ACADEMIC DATA INSERTED SUCCESSFULLY!\n');
  
  // Verify counts
  const { count: deptCount } = await supabase.from('departments').select('*', { count: 'exact', head: true });
  const { count: progCount } = await supabase.from('programs').select('*', { count: 'exact', head: true });
  const { count: courseCount } = await supabase.from('courses').select('*', { count: 'exact', head: true });
  
  console.log('Summary:');
  console.log(`   Departments: ${deptCount || 0}`);
  console.log(`   Programs: ${progCount || 0}`);
  console.log(`   Courses: ${courseCount || 0}`);
  console.log('\n🎯 Your system now has REAL academic data!');
  console.log('═══════════════════════════════════════════════════\n');
}

insertAcademicData();
