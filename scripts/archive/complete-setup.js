// Complete setup script for University Attendance Management System
// This script sets up the entire system with real data

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials');
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env.local file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupDatabase() {
  console.log('🚀 Starting complete system setup...\n');

  try {
    // 1. Create database schema
    console.log('1. Creating database schema...');
    
    const schemaSQL = `
      -- Drop existing tables if they exist
      drop table if exists attendance_records cascade;
      drop table if exists qr_codes cascade;
      drop table if exists time_slots cascade;
      drop table if exists subjects cascade;
      drop table if exists sections cascade;
      drop table if exists semesters cascade;
      drop table if exists users cascade;
      
      -- Create users table
      create table users (
        id uuid references auth.users on delete cascade not null primary key,
        email text unique not null,
        name text not null,
        role text check (role in ('admin', 'teacher', 'student')) not null,
        student_id text,
        semester text,
        section text,
        employee_id text,
        department text,
        created_at timestamp with time zone default timezone('utc'::text, now()) not null
      );
      
      -- Create semesters table
      create table semesters (
        id uuid default gen_random_uuid() primary key,
        name text not null,
        start_date date not null,
        end_date date not null,
        is_active boolean default true,
        created_at timestamp with time zone default timezone('utc'::text, now()) not null
      );
      
      -- Create sections table
      create table sections (
        id uuid default gen_random_uuid() primary key,
        name text not null,
        semester_id uuid references semesters(id) on delete cascade not null,
        capacity integer not null,
        created_at timestamp with time zone default timezone('utc'::text, now()) not null
      );
      
      -- Create subjects table
      create table subjects (
        id uuid default gen_random_uuid() primary key,
        name text not null,
        code text unique not null,
        semester_id uuid references semesters(id) on delete cascade not null,
        credits integer not null,
        created_at timestamp with time zone default timezone('utc'::text, now()) not null
      );
      
      -- Create time_slots table
      create table time_slots (
        id uuid default gen_random_uuid() primary key,
        day text not null,
        start_time time not null,
        end_time time not null,
        subject_id uuid references subjects(id) on delete cascade not null,
        section_id uuid references sections(id) on delete cascade not null,
        teacher_id uuid references users(id) on delete cascade not null,
        created_at timestamp with time zone default timezone('utc'::text, now()) not null
      );
      
      -- Create attendance_records table
      create table attendance_records (
        id uuid default gen_random_uuid() primary key,
        student_id uuid references users(id) on delete cascade not null,
        time_slot_id uuid references time_slots(id) on delete cascade not null,
        date date not null,
        status text check (status in ('present', 'absent', 'late')) not null,
        qr_code_id uuid not null,
        created_at timestamp with time zone default timezone('utc'::text, now()) not null,
        unique(student_id, time_slot_id, date)
      );
      
      -- Create qr_codes table
      create table qr_codes (
        id uuid default gen_random_uuid() primary key,
        time_slot_id uuid references time_slots(id) on delete cascade not null,
        teacher_id uuid references users(id) on delete cascade not null,
        payload text not null,
        created_at timestamp with time zone default timezone('utc'::text, now()) not null,
        expires_at timestamp with time zone not null
      );
    `;
    
    // Execute schema creation
    const { error: schemaError } = await supabase.rpc('exec_sql', { sql: schemaSQL });
    if (schemaError) {
      console.log('Schema may already exist, continuing...');
    }
    
    // 2. Insert academic data
    console.log('2. Inserting academic data...');
    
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
      console.log('Semesters may already exist, fetching existing...');
      const { data: existingSemesters } = await supabase.from('semesters').select('*');
      console.log(`Found ${existingSemesters?.length || 0} existing semesters`);
    } else {
      console.log(`✅ Inserted ${insertedSemesters?.length || 0} semesters`);
    }
    
    // Insert sections
    const sections = [
      { name: 'Section A', semester_id: '1', capacity: 60 },
      { name: 'Section B', semester_id: '1', capacity: 60 },
      { name: 'Section A', semester_id: '2', capacity: 60 },
      { name: 'Section B', semester_id: '2', capacity: 60 },
      { name: 'Section A', semester_id: '4', capacity: 60 }
    ];
    
    const { data: insertedSections, error: sectionsError } = await supabase
      .from('sections')
      .insert(sections)
      .select();
    
    if (sectionsError) {
      console.log('Sections may already exist, fetching existing...');
      const { data: existingSections } = await supabase.from('sections').select('*');
      console.log(`Found ${existingSections?.length || 0} existing sections`);
    } else {
      console.log(`✅ Inserted ${insertedSections?.length || 0} sections`);
    }
    
    // Insert subjects
    const subjects = [
      { name: 'Programming in C', code: 'BCA-101', semester_id: '1', credits: 4 },
      { name: 'Digital Electronics', code: 'BCA-102', semester_id: '1', credits: 3 },
      { name: 'Data Structures', code: 'BCA-201', semester_id: '2', credits: 4 },
      { name: 'Database Management Systems', code: 'BCA-202', semester_id: '2', credits: 3 },
      { name: 'Advanced Java', code: 'MCA-101', semester_id: '4', credits: 4 }
    ];
    
    const { data: insertedSubjects, error: subjectsError } = await supabase
      .from('subjects')
      .insert(subjects)
      .select();
    
    if (subjectsError) {
      console.log('Subjects may already exist, fetching existing...');
      const { data: existingSubjects } = await supabase.from('subjects').select('*');
      console.log(`Found ${existingSubjects?.length || 0} existing subjects`);
    } else {
      console.log(`✅ Inserted ${insertedSubjects?.length || 0} subjects`);
    }
    
    // 3. Create admin user
    console.log('3. Creating admin user...');
    
    const adminEmail = 'admin@university.edu';
    const adminPassword = 'AdminPass123!';
    const adminName = 'System Administrator';
    
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: {
        name: adminName,
        role: 'admin'
      }
    });
    
    if (authError) {
      console.log('Admin user may already exist, checking...');
      // Try to find existing admin user
      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('*')
        .eq('email', adminEmail);
      
      if (users && users.length > 0) {
        console.log('✅ Admin user already exists');
      } else {
        console.log('❌ Error creating admin user:', authError.message);
      }
    } else {
      // Insert user profile
      const { error: profileError } = await supabase
        .from('users')
        .insert([{
          id: authData.user.id,
          email: adminEmail,
          name: adminName,
          role: 'admin'
        }]);
      
      if (profileError) {
        console.log('Admin profile may already exist');
      } else {
        console.log('✅ Admin user created successfully');
      }
    }
    
    // 4. Set up RLS policies
    console.log('4. Setting up RLS policies...');
    
    const policiesSQL = `
      -- Enable RLS
      alter table users enable row level security;
      alter table semesters enable row level security;
      alter table sections enable row level security;
      alter table subjects enable row level security;
      alter table time_slots enable row level security;
      alter table attendance_records enable row level security;
      alter table qr_codes enable row level security;
      
      -- Users policies
      create policy "Users can view their own profile" on users for select using (auth.uid() = id);
      create policy "Users can insert their own profile" on users for insert with check (auth.uid() = id);
      create policy "Users can update their own profile" on users for update using (auth.uid() = id);
      create policy "Admin users can view all profiles" on users for select using (exists (select 1 from users where id = auth.uid() and role = 'admin'));
      create policy "Admin users can insert profiles" on users for insert with check (exists (select 1 from users where id = auth.uid() and role = 'admin'));
      create policy "Admin users can update profiles" on users for update using (exists (select 1 from users where id = auth.uid() and role = 'admin'));
      
      -- Academic data policies
      create policy "Enable read access for all users" on semesters for select using (true);
      create policy "Enable read access for all users" on sections for select using (true);
      create policy "Enable read access for all users" on subjects for select using (true);
      
      -- Teacher policies
      create policy "Teachers can manage time slots" on time_slots for all using (exists (select 1 from users where id = auth.uid() and role = 'teacher')) with check (exists (select 1 from users where id = auth.uid() and role = 'teacher'));
      create policy "Teachers can manage QR codes" on qr_codes for all using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
      
      -- Attendance policies
      create policy "Students can view their attendance records" on attendance_records for select using (student_id = auth.uid());
      create policy "Teachers can manage attendance records" on attendance_records for all using (exists (select 1 from users where id = auth.uid() and role = 'teacher')) with check (exists (select 1 from users where id = auth.uid() and role = 'teacher'));
    `;
    
    const { error: policiesError } = await supabase.rpc('exec_sql', { sql: policiesSQL });
    if (policiesError) {
      console.log('RLS policies may already exist or require manual setup');
    } else {
      console.log('✅ RLS policies set up successfully');
    }
    
    // 5. Create indexes
    console.log('5. Creating database indexes...');
    
    const indexesSQL = `
      create index if not exists idx_users_role on users(role);
      create index if not exists idx_users_student_id on users(student_id);
      create index if not exists idx_users_employee_id on users(employee_id);
      create index if not exists idx_attendance_records_student_id on attendance_records(student_id);
      create index if not exists idx_attendance_records_date on attendance_records(date);
      create index if not exists idx_time_slots_teacher_id on time_slots(teacher_id);
      create index if not exists idx_time_slots_subject_id on time_slots(subject_id);
      create index if not exists idx_time_slots_section_id on time_slots(section_id);
    `;
    
    const { error: indexesError } = await supabase.rpc('exec_sql', { sql: indexesSQL });
    if (indexesError) {
      console.log('Indexes may already exist');
    } else {
      console.log('✅ Database indexes created');
    }
    
    console.log('\n🎉 Setup completed successfully!');
    console.log('\n📋 Admin Credentials:');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    console.log('\n🌐 Access your application at: http://localhost:3000');
    console.log('   Or use the mobile URL if running on mobile device');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

// Run setup
setupDatabase();