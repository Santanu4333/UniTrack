-- University Attendance Management System - Database Schema

-- Drop existing tables if they exist (for schema updates)
drop table if exists attendance_records cascade;
drop table if exists qr_codes cascade;
drop table if exists time_slots cascade;
drop table if exists subjects cascade;
drop table if exists sections cascade;
drop table if exists semesters cascade;
drop table if exists users cascade;

-- Create users table with additional fields for students and teachers
create table users (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  name text not null,
  role text check (role in ('admin', 'teacher', 'student')) not null,
  -- Student-specific fields (nullable for teachers and admins)
  student_id text,
  semester text,
  section text,
  -- Teacher-specific fields (nullable for students and admins)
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

-- Insert some sample data for semesters, sections, and courses
insert into semesters (name, start_date, end_date, is_active) values 
('BCA Semester 1', '2023-09-01', '2024-05-31', true),
('BCA Semester 2', '2023-09-01', '2024-05-31', true),
('BCA Semester 3', '2023-09-01', '2024-05-31', true),
('MCA Semester 1', '2023-09-01', '2024-05-31', true),
('MCA Semester 2', '2023-09-01', '2024-05-31', true);

insert into sections (name, semester_id, capacity) values 
('Section A', (select id from semesters where name = 'BCA Semester 1'), 60),
('Section B', (select id from semesters where name = 'BCA Semester 1'), 60),
('Section A', (select id from semesters where name = 'BCA Semester 2'), 60),
('Section B', (select id from semesters where name = 'BCA Semester 2'), 60),
('Section A', (select id from semesters where name = 'MCA Semester 1'), 60);

insert into subjects (name, code, semester_id, credits) values 
('Programming in C', 'BCA-101', (select id from semesters where name = 'BCA Semester 1'), 4),
('Digital Electronics', 'BCA-102', (select id from semesters where name = 'BCA Semester 1'), 3),
('Data Structures', 'BCA-201', (select id from semesters where name = 'BCA Semester 2'), 4),
('Database Management Systems', 'BCA-202', (select id from semesters where name = 'BCA Semester 2'), 3),
('Advanced Java', 'MCA-101', (select id from semesters where name = 'MCA Semester 1'), 4);

-- Set up Row Level Security (RLS)
alter table users enable row level security;
alter table semesters enable row level security;
alter table sections enable row level security;
alter table subjects enable row level security;
alter table time_slots enable row level security;
alter table attendance_records enable row level security;
alter table qr_codes enable row level security;

-- RLS Policies for users table
create policy "Users can view their own profile" on users for select using (auth.uid() = id);
create policy "Users can insert their own profile" on users for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on users for update using (auth.uid() = id);
create policy "Admin users can view all profiles" on users for select using (exists (select 1 from users where id = auth.uid() and role = 'admin'));
create policy "Admin users can insert profiles" on users for insert with check (exists (select 1 from users where id = auth.uid() and role = 'admin'));
create policy "Admin users can update profiles" on users for update using (exists (select 1 from users where id = auth.uid() and role = 'admin'));

-- RLS Policies for other tables (simplified for demo purposes)
create policy "Enable read access for all users" on semesters for select using (true);
create policy "Enable read access for all users" on sections for select using (true);
create policy "Enable read access for all users" on subjects for select using (true);
create policy "Teachers can manage time slots" on time_slots for all using (exists (select 1 from users where id = auth.uid() and role = 'teacher')) with check (exists (select 1 from users where id = auth.uid() and role = 'teacher'));
create policy "Students can view their attendance records" on attendance_records for select using (student_id = auth.uid());
create policy "Teachers can manage attendance records" on attendance_records for all using (exists (select 1 from users where id = auth.uid() and role = 'teacher')) with check (exists (select 1 from users where id = auth.uid() and role = 'teacher'));
create policy "Teachers can manage QR codes" on qr_codes for all using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

-- Create indexes for better performance
create index idx_users_role on users(role);
create index idx_users_student_id on users(student_id);
create index idx_users_employee_id on users(employee_id);
create index idx_attendance_records_student_id on attendance_records(student_id);
create index idx_attendance_records_date on attendance_records(date);
create index idx_time_slots_teacher_id on time_slots(teacher_id);
create index idx_time_slots_subject_id on time_slots(subject_id);
create index idx_time_slots_section_id on time_slots(section_id);