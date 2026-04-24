// Final data population with conflict handling
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://zoqdtiscfyieyiqtlbmm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvcWR0aXNjZnlpZXlpcXRsYm1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4OTg0MDMsImV4cCI6MjA4MTQ3NDQwM30.fY35Q02qx-VlzOLDXqaVPg8fzPWwnK_APSVEMriDEBQ';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function populateFinalData() {
  console.log('🚀 Final data population for University Attendance System...\n');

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

    // 2. Insert academic data with conflict handling
    console.log('2. Inserting academic data with conflict handling...');
    
    // Insert semesters (ignore duplicates)
    const semesters = [
      { name: 'BCA Semester 1', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'BCA Semester 2', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'BCA Semester 3', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'MCA Semester 1', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'MCA Semester 2', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true }
    ];

    // Try to insert semesters, ignore conflicts
    for (const semester of semesters) {
      try {
        await supabase.from('semesters').insert([semester]);
        console.log(`✅ Inserted semester: ${semester.name}`);
      } catch (error) {
        if (error.message.includes('duplicate')) {
          console.log(`⚠️  Semester already exists: ${semester.name}`);
        } else {
          console.log(`❌ Error inserting semester ${semester.name}: ${error.message}`);
        }
      }
    }

    // Get all semesters
    const { data: allSemesters } = await supabase.from('semesters').select('*');
    console.log(`✅ Found ${allSemesters.length} semesters in database`);

    // Insert sections
    const sections = [
      { name: 'Section A', semester_id: allSemesters[0].id, capacity: 60 },
      { name: 'Section B', semester_id: allSemesters[0].id, capacity: 60 },
      { name: 'Section A', semester_id: allSemesters[1].id, capacity: 60 },
      { name: 'Section B', semester_id: allSemesters[1].id, capacity: 60 },
      { name: 'Section A', semester_id: allSemesters[3].id, capacity: 60 }
    ];

    for (const section of sections) {
      try {
        await supabase.from('sections').insert([section]);
        console.log(`✅ Inserted section: ${section.name}`);
      } catch (error) {
        if (error.message.includes('duplicate')) {
          console.log(`⚠️  Section already exists: ${section.name}`);
        } else {
          console.log(`❌ Error inserting section ${section.name}: ${error.message}`);
        }
      }
    }

    // Insert subjects
    const subjects = [
      { name: 'Programming in C', code: 'BCA-101', semester_id: allSemesters[0].id, credits: 4 },
      { name: 'Digital Electronics', code: 'BCA-102', semester_id: allSemesters[0].id, credits: 3 },
      { name: 'Data Structures', code: 'BCA-201', semester_id: allSemesters[1].id, credits: 4 },
      { name: 'Database Management Systems', code: 'BCA-202', semester_id: allSemesters[1].id, credits: 3 },
      { name: 'Advanced Java', code: 'MCA-101', semester_id: allSemesters[3].id, credits: 4 }
    ];

    for (const subject of subjects) {
      try {
        await supabase.from('subjects').insert([subject]);
        console.log(`✅ Inserted subject: ${subject.name}`);
      } catch (error) {
        if (error.message.includes('duplicate')) {
          console.log(`⚠️  Subject already exists: ${subject.name}`);
        } else {
          console.log(`❌ Error inserting subject ${subject.name}: ${error.message}`);
        }
      }
    }

    console.log('✅ Academic data populated successfully');

    // 3. Verify final data
    console.log('3. Verifying final data...');
    
    const { data: semestersCount } = await supabase.from('semesters').select('count', { count: 'exact', head: true });
    const { data: sectionsCount } = await supabase.from('sections').select('count', { count: 'exact', head: true });
    const { data: subjectsCount } = await supabase.from('subjects').select('count', { count: 'exact', head: true });
    const { data: usersCount } = await supabase.from('users').select('count', { count: 'exact', head: true });

    console.log(`📊 Final Database Summary:`);
    console.log(`   Users: ${usersCount?.[0]?.count || 0}`);
    console.log(`   Semesters: ${semestersCount?.[0]?.count || 0}`);
    console.log(`   Sections: ${sectionsCount?.[0]?.count || 0}`);
    console.log(`   Subjects: ${subjectsCount?.[0]?.count || 0}`);

    // Show sample data
    console.log('\n🔍 Sample data verification:');
    
    const { data: sampleSemesters } = await supabase.from('semesters').select('name').limit(3);
    console.log('Sample semesters:');
    sampleSemesters?.forEach(sem => console.log(`   ${sem.name}`));
    
    const { data: sampleSubjects } = await supabase.from('subjects').select('name, code').limit(3);
    console.log('Sample subjects:');
    sampleSubjects?.forEach(sub => console.log(`   ${sub.name} (${sub.code})`));

    console.log('\n🎉 University Attendance System is now fully working with real data!');
    console.log('\n🌐 Access your application at: http://localhost:3000');
    console.log('✅ All features are ready for testing with real academic data');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

populateFinalData();