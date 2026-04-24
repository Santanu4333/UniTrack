-- Complete Database Schema for University Attendance System
-- Run this in Supabase SQL Editor

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS attendance_records CASCADE;
DROP TABLE IF EXISTS qr_codes CASCADE;
DROP TABLE IF EXISTS time_slots CASCADE;
DROP TABLE IF EXISTS subjects CASCADE;
DROP TABLE IF EXISTS sections CASCADE;
DROP TABLE IF EXISTS semesters CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS programs CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Departments Table (no dependencies)
CREATE TABLE departments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Programs Table (depends on departments)
CREATE TABLE programs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  type TEXT CHECK (type IN ('Undergraduate', 'Postgraduate', 'Diploma', 'Certificate')) NOT NULL,
  duration_years INTEGER NOT NULL,
  department_code TEXT REFERENCES departments(code),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Courses Table (standalone)
CREATE TABLE courses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  credits INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Users Table (references auth.users)
CREATE TABLE users (
  id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT CHECK (role IN ('admin', 'teacher', 'student')) NOT NULL,
  -- Student-specific fields
  student_id TEXT,
  semester TEXT,
  section TEXT,
  -- Teacher-specific fields
  employee_id TEXT,
  department_code TEXT REFERENCES departments(code),
  pending BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Semesters Table
CREATE TABLE semesters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Sections Table (depends on semesters)
CREATE TABLE sections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  semester_id UUID REFERENCES semesters(id) ON DELETE CASCADE NOT NULL,
  capacity INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Subjects Table (depends on semesters)
CREATE TABLE subjects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  semester_id UUID REFERENCES semesters(id) ON DELETE CASCADE NOT NULL,
  credits INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(code, semester_id)
);

-- 8. Time Slots Table (depends on subjects, sections, users)
CREATE TABLE time_slots (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  day TEXT NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
  section_id UUID REFERENCES sections(id) ON DELETE CASCADE NOT NULL,
  teacher_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. Attendance Records Table (depends on users, time_slots)
CREATE TABLE attendance_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  time_slot_id UUID REFERENCES time_slots(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  status TEXT CHECK (status IN ('present', 'absent', 'late')) NOT NULL,
  qr_code_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(student_id, time_slot_id, date)
);

-- 10. QR Codes Table (depends on time_slots, users)
CREATE TABLE qr_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  time_slot_id UUID REFERENCES time_slots(id) ON DELETE CASCADE NOT NULL,
  teacher_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  payload TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Enable Row Level Security
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;

-- Create policies (allow all for now - can be restricted later)
CREATE POLICY "Allow public access" ON departments FOR ALL USING (true);
CREATE POLICY "Allow public access" ON programs FOR ALL USING (true);
CREATE POLICY "Allow public access" ON courses FOR ALL USING (true);
CREATE POLICY "Allow public access" ON users FOR ALL USING (true);
CREATE POLICY "Allow public access" ON semesters FOR ALL USING (true);
CREATE POLICY "Allow public access" ON sections FOR ALL USING (true);
CREATE POLICY "Allow public access" ON subjects FOR ALL USING (true);
CREATE POLICY "Allow public access" ON time_slots FOR ALL USING (true);
CREATE POLICY "Allow public access" ON attendance_records FOR ALL USING (true);
CREATE POLICY "Allow public access" ON qr_codes FOR ALL USING (true);

-- Insert Real Data

-- Departments
INSERT INTO departments (name, code) VALUES
('Computer Science', 'CS'),
('Information Technology', 'IT'),
('Electronics & Communication', 'EC'),
('Mechanical Engineering', 'ME'),
('Civil Engineering', 'CE'),
('Electrical Engineering', 'EE'),
('Mathematics', 'MATH'),
('Physics', 'PHY'),
('Chemistry', 'CHEM'),
('Business Administration', 'MBA');

-- Programs
INSERT INTO programs (name, code, type, duration_years, department_code) VALUES
('Bachelor of Computer Applications', 'BCA', 'Undergraduate', 3, 'CS'),
('Master of Computer Applications', 'MCA', 'Postgraduate', 2, 'CS'),
('B.Tech Computer Science', 'BTech-CS', 'Undergraduate', 4, 'CS'),
('B.Tech Information Technology', 'BTech-IT', 'Undergraduate', 4, 'IT'),
('B.Tech Electronics', 'BTech-EC', 'Undergraduate', 4, 'EC'),
('B.Sc Computer Science', 'BSc-CS', 'Undergraduate', 3, 'CS'),
('M.Sc Computer Science', 'MSc-CS', 'Postgraduate', 2, 'CS'),
('MBA', 'MBA', 'Postgraduate', 2, 'MBA');

-- Courses
INSERT INTO courses (name, code, credits) VALUES
('Programming in C', 'BCA-101', 4),
('Digital Electronics', 'BCA-102', 3),
('Data Structures', 'BCA-201', 4),
('Database Management', 'BCA-202', 3),
('Object Oriented Programming', 'BCA-301', 4),
('Web Development', 'BCA-302', 3),
('Advanced Java', 'MCA-101', 4),
('Software Engineering', 'MCA-102', 3),
('Machine Learning', 'MCA-201', 4),
('Cloud Computing', 'MCA-202', 3);
