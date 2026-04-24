// Quick data population script for existing system
const { createClient } = require('@supabase/supabase-js');

// Use your existing credentials
const supabaseUrl = 'https://zoqdtiscfyieyiqtlbmm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvcWR0aXNjZnlpZXlpcXRsYm1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4OTg0MDMsImV4cCI6MjA4MTQ3NDQwM30.fY35Q02qx-VlzOLDXqaVPg8fzPWwnK_APSVEMriDEBQ';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function populateData() {
  console.log('🚀 Populating University Attendance System with real data...\n');

  try {
    // Test connection
    console.log('1. Testing database connection...');
    const { data: test, error: testError } = await supabase
      .from('users')
      .select('count', { count: 'exact', head: true });
    
    if (testError) {
      console.log('❌ Database connection failed:', testError.message);
      process.exit(1);
    }
    console.log('✅ Database connected successfully');

    // 2. Insert academic data
    console.log('2. Inserting academic data...');
    
    // Insert semesters with conflict resolution
    const semesters = [
      { name: 'BCA Semester 1', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'BCA Semester 2', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'BCA Semester 3', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'MCA Semester 1', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'MCA Semester 2', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true }
    ];

    for (const semester of semesters) {
      const { error } = await supabase
        .from('semesters')
        .upsert([semester], { onConflict: 'name' });
      if (error) console.log(`Warning: ${error.message}`);
    }

    // Get semesters for foreign key references
    const { data: semesterData } = await supabase.from('semesters').select('*');
    console.log(`Found ${semesterData.length} semesters`);

    // Insert sections
    const sections = [
      { name: 'Section A', semester_id: semesterData[0].id, capacity: 60 },
      { name: 'Section B', semester_id: semesterData[0].id, capacity: 60 },
      { name: 'Section A', semester_id: semesterData[1].id, capacity: 60 },
      { name: 'Section B', semester_id: semesterData[1].id, capacity: 60 },
      { name: 'Section A', semester_id: semesterData[3].id, capacity: 60 }
    ];

    for (const section of sections) {
      const { error } = await supabase
        .from('sections')
        .upsert([section], { onConflict: 'name,semester_id' });
      if (error) console.log(`Warning: ${error.message}`);
    }

    // Insert subjects
    const subjects = [
      { name: 'Programming in C', code: 'BCA-101', semester_id: semesterData[0].id, credits: 4 },
      { name: 'Digital Electronics', code: 'BCA-102', semester_id: semesterData[0].id, credits: 3 },
      { name: 'Data Structures', code: 'BCA-201', semester_id: semesterData[1].id, credits: 4 },
      { name: 'Database Management Systems', code: 'BCA-202', semester_id: semesterData[1].id, credits: 3 },
      { name: 'Advanced Java', code: 'MCA-101', semester_id: semesterData[3].id, credits: 4 }
    ];

    for (const subject of subjects) {
      const { error } = await supabase
        .from('subjects')
        .upsert([subject], { onConflict: 'code' });
      if (error) console.log(`Warning: ${error.message}`);
    }

    console.log('✅ Academic data populated successfully');

    // 3. Verify data count
    console.log('3. Verifying data...');
    
    const { data: semestersCount } = await supabase.from('semesters').select('count', { count: 'exact', head: true });
    const { data: sectionsCount } = await supabase.from('sections').select('count', { count: 'exact', head: true });
    const { data: subjectsCount } = await supabase.from('subjects').select('count', { count: 'exact', head: true });
    const { data: usersCount } = await supabase.from('users').select('count', { count: 'exact', head: true });

    console.log(`📊 Database Summary:`);
    console.log(`   Users: ${usersCount?.[0]?.count || 0}`);
    console.log(`   Semesters: ${semestersCount?.[0]?.count || 0}`);
    console.log(`   Sections: ${sectionsCount?.[0]?.count || 0}`);
    console.log(`   Subjects: ${subjectsCount?.[0]?.count || 0}`);

    console.log('\n🎉 Real data setup completed successfully!');
    console.log('\n🌐 Access your application at: http://localhost:3000');
    console.log('✅ You can now test all features with real data');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

populateData();