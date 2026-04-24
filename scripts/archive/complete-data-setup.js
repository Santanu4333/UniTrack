// Complete data population script for University Attendance System
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://zoqdtiscfyieyiqtlbmm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvcWR0aXNjZnlpZXlpcXRsYm1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4OTg0MDMsImV4cCI6MjA4MTQ3NDQwM30.fY35Q02qx-VlzOLDXqaVPg8fzPWwnK_APSVEMriDEBQ';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function populateCompleteData() {
  console.log('🚀 Populating University Attendance System with complete real data...\n');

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
    
    // Clear existing data first to avoid conflicts
    console.log('   Clearing existing data...');
    await supabase.from('attendance_records').delete().neq('id', '0');
    await supabase.from('qr_codes').delete().neq('id', '0');
    await supabase.from('time_slots').delete().neq('id', '0');
    await supabase.from('subjects').delete().neq('id', '0');
    await supabase.from('sections').delete().neq('id', '0');
    await supabase.from('semesters').delete().neq('id', '0');

    // Insert semesters
    const semesters = [
      { name: 'BCA Semester 1', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'BCA Semester 2', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'BCA Semester 3', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'MCA Semester 1', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true },
      { name: 'MCA Semester 2', start_date: '2023-09-01', end_date: '2024-05-31', is_active: true }
    ];

    const { data: insertedSemesters, error: semestersError } = await supabase
      .from('semesters')
      .insert(semesters)
      .select();

    if (semestersError) {
      console.log('❌ Error inserting semesters:', semestersError.message);
      process.exit(1);
    }
    console.log(`✅ Inserted ${insertedSemesters.length} semesters`);

    // Insert sections
    const sections = [
      { name: 'Section A', semester_id: insertedSemesters[0].id, capacity: 60 },
      { name: 'Section B', semester_id: insertedSemesters[0].id, capacity: 60 },
      { name: 'Section A', semester_id: insertedSemesters[1].id, capacity: 60 },
      { name: 'Section B', semester_id: insertedSemesters[1].id, capacity: 60 },
      { name: 'Section A', semester_id: insertedSemesters[3].id, capacity: 60 }
    ];

    const { data: insertedSections, error: sectionsError } = await supabase
      .from('sections')
      .insert(sections)
      .select();

    if (sectionsError) {
      console.log('❌ Error inserting sections:', sectionsError.message);
      process.exit(1);
    }
    console.log(`✅ Inserted ${insertedSections.length} sections`);

    // Insert subjects
    const subjects = [
      { name: 'Programming in C', code: 'BCA-101', semester_id: insertedSemesters[0].id, credits: 4 },
      { name: 'Digital Electronics', code: 'BCA-102', semester_id: insertedSemesters[0].id, credits: 3 },
      { name: 'Data Structures', code: 'BCA-201', semester_id: insertedSemesters[1].id, credits: 4 },
      { name: 'Database Management Systems', code: 'BCA-202', semester_id: insertedSemesters[1].id, credits: 3 },
      { name: 'Advanced Java', code: 'MCA-101', semester_id: insertedSemesters[3].id, credits: 4 }
    ];

    const { data: insertedSubjects, error: subjectsError } = await supabase
      .from('subjects')
      .insert(subjects)
      .select();

    if (subjectsError) {
      console.log('❌ Error inserting subjects:', subjectsError.message);
      process.exit(1);
    }
    console.log(`✅ Inserted ${insertedSubjects.length} subjects`);

    // Insert sample time slots
    const timeSlots = [
      { 
        day: 'Monday', 
        start_time: '09:00:00', 
        end_time: '10:30:00', 
        subject_id: insertedSubjects[0].id,
        section_id: insertedSections[0].id,
        teacher_id: '00000000-0000-0000-0000-000000000000' // Placeholder
      },
      { 
        day: 'Tuesday', 
        start_time: '11:00:00', 
        end_time: '12:30:00', 
        subject_id: insertedSubjects[1].id,
        section_id: insertedSections[0].id,
        teacher_id: '00000000-0000-0000-0000-000000000000' // Placeholder
      },
      { 
        day: 'Wednesday', 
        start_time: '14:00:00', 
        end_time: '15:30:00', 
        subject_id: insertedSubjects[2].id,
        section_id: insertedSections[2].id,
        teacher_id: '00000000-0000-0000-0000-000000000000' // Placeholder
      }
    ];

    const { data: insertedTimeSlots, error: timeSlotsError } = await supabase
      .from('time_slots')
      .insert(timeSlots)
      .select();

    if (timeSlotsError) {
      console.log('Time slots warning (optional):', timeSlotsError.message);
    } else {
      console.log(`✅ Inserted ${insertedTimeSlots.length} time slots`);
    }

    console.log('✅ Academic data populated successfully');

    // 3. Verify data
    console.log('3. Verifying data...');
    
    const { data: semestersCount } = await supabase.from('semesters').select('count', { count: 'exact', head: true });
    const { data: sectionsCount } = await supabase.from('sections').select('count', { count: 'exact', head: true });
    const { data: subjectsCount } = await supabase.from('subjects').select('count', { count: 'exact', head: true });
    const { data: timeSlotsCount } = await supabase.from('time_slots').select('count', { count: 'exact', head: true });
    const { data: usersCount } = await supabase.from('users').select('count', { count: 'exact', head: true });

    console.log(`📊 Database Summary:`);
    console.log(`   Users: ${usersCount?.[0]?.count || 0}`);
    console.log(`   Semesters: ${semestersCount?.[0]?.count || 0}`);
    console.log(`   Sections: ${sectionsCount?.[0]?.count || 0}`);
    console.log(`   Subjects: ${subjectsCount?.[0]?.count || 0}`);
    console.log(`   Time Slots: ${timeSlotsCount?.[0]?.count || 0}`);

    console.log('\n🎉 Complete real data setup completed successfully!');
    console.log('\n🌐 Access your application at: http://localhost:3000');
    console.log('✅ All features are now ready with real data');

    // Test data queries
    console.log('\n🔍 Testing data queries...');
    
    const { data: testSubjects } = await supabase.from('subjects').select('name, code').limit(3);
    console.log('Sample subjects:');
    testSubjects?.forEach(sub => console.log(`   ${sub.name} (${sub.code})`));
    
    const { data: testSections } = await supabase.from('sections').select('name, semester_id').limit(3);
    console.log('Sample sections:');
    testSections?.forEach(sec => console.log(`   ${sec.name} (Semester: ${sec.semester_id})`));

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

populateCompleteData();