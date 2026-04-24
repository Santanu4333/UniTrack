// Simple Real Data Setup Script
// This script sets up essential real data for the university attendance system
// Run with: node simple-setup.js

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Read environment variables from .env.local file
function loadEnv() {
  const envPath = path.resolve(__dirname, '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const lines = envContent.split('\n');
    lines.forEach(line => {
      if (line.trim() && !line.startsWith('#')) {
        const [key, value] = line.split('=');
        if (key && value) {
          process.env[key.trim()] = value.trim();
        }
      }
    });
  }
}

loadEnv();

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.log('Please ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in your .env.local file');
  process.exit(1);
}

console.log('✅ Environment variables loaded successfully');
const supabase = createClient(supabaseUrl, supabaseKey);

async function simpleSetup() {
  console.log('🚀 Setting up essential real data...\n');
  
  try {
    // Create admin user
    console.log('1. Creating admin user...');
    await createAdminUser();
    
    // Create sample teacher
    console.log('\n2. Creating sample teacher...');
    await createSampleTeacher();
    
    // Create sample student
    console.log('\n3. Creating sample student...');
    await createSampleStudent();
    
    // Create sample academic data
    console.log('\n4. Creating sample academic data...');
    await createSampleAcademicData();
    
    console.log('\n🎉 Simple setup completed successfully!');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

async function createAdminUser() {
  try {
    // Check if admin already exists
    const { data: existingAdmin } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'admin@university.edu')
      .eq('role', 'admin')
      .single();
    
    if (existingAdmin) {
      console.log('   ✅ Admin user already exists');
      return;
    }
    
    // Create admin user in auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: 'admin@university.edu',
      password: 'AdminPass123!',
      options: {
        data: {
          name: 'Admin User'
        }
      }
    });
    
    if (authError) {
      console.log('   ⚠️  Admin creation failed:', authError.message);
      return;
    }
    
    // Create user profile
    const { error: profileError } = await supabase
      .from('users')
      .insert([{
        id: authData.user.id,
        email: 'admin@university.edu',
        name: 'Admin User',
        role: 'admin'
      }]);
    
    if (profileError) {
      console.log('   ⚠️  Admin profile creation failed:', profileError.message);
    } else {
      console.log('   ✅ Admin user created successfully');
    }
    
  } catch (error) {
    console.error('   ❌ Admin creation failed:', error.message);
  }
}

async function createSampleTeacher() {
  try {
    // Check if teacher already exists
    const { data: existingTeacher } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'teacher@university.edu')
      .eq('role', 'teacher')
      .single();
    
    if (existingTeacher) {
      console.log('   ✅ Sample teacher already exists');
      return;
    }
    
    // Create teacher user in auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: 'teacher@university.edu',
      password: 'TeacherPass123!',
      options: {
        data: {
          name: 'Sample Teacher'
        }
      }
    });
    
    if (authError) {
      console.log('   ⚠️  Teacher creation failed:', authError.message);
      return;
    }
    
    // Create user profile
    const { error: profileError } = await supabase
      .from('users')
      .insert([{
        id: authData.user.id,
        email: 'teacher@university.edu',
        name: 'Sample Teacher',
        role: 'teacher',
        employee_id: 'EMP001',
        department: 'Computer Science'
      }]);
    
    if (profileError) {
      console.log('   ⚠️  Teacher profile creation failed:', profileError.message);
    } else {
      console.log('   ✅ Sample teacher created successfully');
    }
    
  } catch (error) {
    console.error('   ❌ Teacher creation failed:', error.message);
  }
}

async function createSampleStudent() {
  try {
    // Check if student already exists
    const { data: existingStudent } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'student@university.edu')
      .eq('role', 'student')
      .single();
    
    if (existingStudent) {
      console.log('   ✅ Sample student already exists');
      return;
    }
    
    // Create student user in auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: 'student@university.edu',
      password: 'StudentPass123!',
      options: {
        data: {
          name: 'Sample Student'
        }
      }
    });
    
    if (authError) {
      console.log('   ⚠️  Student creation failed:', authError.message);
      return;
    }
    
    // Create user profile
    const { error: profileError } = await supabase
      .from('users')
      .insert([{
        id: authData.user.id,
        email: 'student@university.edu',
        name: 'Sample Student',
        role: 'student',
        student_id: 'STU001',
        semester: 'BCA Semester 1',
        section: 'Section A'
      }]);
    
    if (profileError) {
      console.log('   ⚠️  Student profile creation failed:', profileError.message);
    } else {
      console.log('   ✅ Sample student created successfully');
    }
    
  } catch (error) {
    console.error('   ❌ Student creation failed:', error.message);
  }
}

async function createSampleAcademicData() {
  try {
    // Create semester
    const { data: semesterData, error: semesterError } = await supabase
      .from('semesters')
      .insert([{
        name: 'BCA Semester 1',
        start_date: '2023-09-01',
        end_date: '2024-05-31',
        is_active: true
      }])
      .select()
      .single();
    
    if (semesterError) {
      console.log('   ⚠️  Semester creation failed:', semesterError.message);
    } else {
      console.log('   ✅ Semester created successfully');
      
      // Create section
      const { data: sectionData, error: sectionError } = await supabase
        .from('sections')
        .insert([{
          name: 'Section A',
          semester_id: semesterData.id,
          capacity: 60
        }])
        .select()
        .single();
      
      if (sectionError) {
        console.log('   ⚠️  Section creation failed:', sectionError.message);
      } else {
        console.log('   ✅ Section created successfully');
        
        // Create subject
        const { data: subjectData, error: subjectError } = await supabase
          .from('subjects')
          .insert([{
            name: 'Programming in C',
            code: 'BCA-101',
            semester_id: semesterData.id,
            credits: 4
          }])
          .select()
          .single();
        
        if (subjectError) {
          console.log('   ⚠️  Subject creation failed:', subjectError.message);
        } else {
          console.log('   ✅ Subject created successfully');
        }
      }
    }
    
  } catch (error) {
    console.error('   ❌ Academic data creation failed:', error.message);
  }
}

// Run the setup
simpleSetup();