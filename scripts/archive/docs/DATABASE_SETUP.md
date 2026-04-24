# Database Setup Guide

This guide explains how to set up the database for the University Attendance Management System using Supabase.

## Prerequisites

1. A Supabase account (free tier available at https://supabase.io)
2. A Supabase project created
3. Supabase project URL and anon key (found in Project Settings > API)

## Database Schema Overview

The system uses the following tables:

1. **users** - Stores user information (admins, teachers, students)
2. **semesters** - Academic semesters
3. **sections** - Class sections within semesters
4. **subjects** - Academic subjects/courses
5. **time_slots** - Scheduled class times
6. **attendance_records** - Student attendance records
7. **qr_codes** - QR codes for attendance marking

## Setting Up the Database Tables

### Method 1: Using the SQL Script

1. In your Supabase project dashboard, go to the SQL Editor
2. Copy the contents of `DATABASE_SCHEMA.sql` from this project
3. Paste it into the SQL Editor
4. Click "Run" to execute the script

### Method 2: Manual Table Creation

If you prefer to create the tables manually, follow these steps:

#### 1. Create the Users Table

```sql
-- Create users table with additional fields for students
create table users (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  name text not null,
  role text check (role in ('admin', 'teacher', 'student')) not null,
  -- Student-specific fields (nullable for teachers and admins)
  student_id text,
  semester text,
  section text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

#### 2. Create the Semesters Table

```sql
-- Create semesters table
create table semesters (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  start_date date not null,
  end_date date not null,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

#### 3. Create the Sections Table

```sql
-- Create sections table
create table sections (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  semester_id uuid references semesters(id) on delete cascade not null,
  capacity integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

#### 4. Create the Subjects Table

```sql
-- Create subjects table
create table subjects (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  code text unique not null,
  semester_id uuid references semesters(id) on delete cascade not null,
  credits integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

#### 5. Create the Time Slots Table

```sql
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
```

#### 6. Create the Attendance Records Table

```sql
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
```

#### 7. Create the QR Codes Table

```sql
-- Create qr_codes table
create table qr_codes (
  id uuid default gen_random_uuid() primary key,
  time_slot_id uuid references time_slots(id) on delete cascade not null,
  teacher_id uuid references users(id) on delete cascade not null,
  payload text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  expires_at timestamp with time zone not null
);
```

## Enable Row Level Security

After creating all tables, enable Row Level Security (RLS) for each table:

```sql
-- Set up Row Level Security (RLS)
alter table users enable row level security;
alter table semesters enable row level security;
alter table sections enable row level security;
alter table subjects enable row level security;
alter table time_slots enable row level security;
alter table attendance_records enable row level security;
alter table qr_codes enable row level security;
```

## Create Indexes for Performance

To improve query performance, create indexes on frequently queried columns:

```sql
-- Create indexes for better performance
create index idx_users_role on users(role);
create index idx_users_student_id on users(student_id);
create index idx_attendance_records_student_id on attendance_records(student_id);
create index idx_attendance_records_date on attendance_records(date);
create index idx_time_slots_teacher_id on time_slots(teacher_id);
create index idx_time_slots_subject_id on time_slots(subject_id);
create index idx_time_slots_section_id on time_slots(section_id);
```

## Setting Up Authentication Policies

To control access to all tables, set up the following policies:

1. In your Supabase project, go to Authentication > Policies
2. Add the following policies:

```sql
-- Users can view their own profile
CREATE POLICY "Users can view their own profile" ON users FOR SELECT USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert their own profile" ON users FOR INSERT WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- Admin users can view all profiles
CREATE POLICY "Admin users can view all profiles" ON users FOR SELECT USING (exists (select 1 from users where id = auth.uid() and role = 'admin'));

-- Admin users can insert profiles
CREATE POLICY "Admin users can insert profiles" ON users FOR INSERT WITH CHECK (exists (select 1 from users where id = auth.uid() and role = 'admin'));

-- Admin users can update profiles
CREATE POLICY "Admin users can update profiles" ON users FOR UPDATE USING (exists (select 1 from users where id = auth.uid() and role = 'admin'));

-- Enable read access for all users
CREATE POLICY "Enable read access for all users" ON semesters FOR SELECT USING (true);

-- Enable read access for all users
CREATE POLICY "Enable read access for all users" ON sections FOR SELECT USING (true);

-- Enable read access for all users
CREATE POLICY "Enable read access for all users" ON subjects FOR SELECT USING (true);

-- Teachers can manage time slots
CREATE POLICY "Teachers can manage time slots" ON time_slots FOR ALL USING (exists (select 1 from users where id = auth.uid() and role = 'teacher')) WITH CHECK (exists (select 1 from users where id = auth.uid() and role = 'teacher'));

-- Students can view their attendance records
CREATE POLICY "Students can view their attendance records" ON attendance_records FOR SELECT USING (student_id = auth.uid());

-- Teachers can manage attendance records
CREATE POLICY "Teachers can manage attendance records" ON attendance_records FOR ALL USING (exists (select 1 from users where id = auth.uid() and role = 'teacher')) WITH CHECK (exists (select 1 from users where id = auth.uid() and role = 'teacher'));

-- Teachers can manage QR codes
CREATE POLICY "Teachers can manage QR codes" ON qr_codes FOR ALL USING (teacher_id = auth.uid()) WITH CHECK (teacher_id = auth.uid());
```

## Testing the Database Setup

After setting up the database:

1. Restart your development server
2. Try creating a new user through the registration page
3. Verify that user data is stored correctly in the database
4. Check that student-specific fields are populated for student registrations

## Troubleshooting

### Common Issues

1. **Table already exists errors**: If you're getting errors about tables already existing, you may need to drop the existing tables first:
   ```sql
   drop table if exists qr_codes, attendance_records, time_slots, subjects, sections, semesters, users cascade;
   ```

2. **Foreign key constraint errors**: Make sure you're creating tables in the correct order (dependencies first)

3. **RLS permission errors**: Ensure that RLS policies are properly configured for each table

### Need Help?

If you encounter any issues with the database setup:

1. Check the Supabase SQL editor for error messages
2. Verify that all foreign key relationships are correctly defined
3. Make sure all required environment variables are set in your `.env.local` file
4. Consult the Supabase documentation for more information about table creation and RLS