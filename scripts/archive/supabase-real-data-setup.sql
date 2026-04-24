-- ============================================
-- SUPABASE REAL-DATA CONFIGURATION SCRIPT
-- Run this in Supabase SQL Editor
-- ============================================

-- This script configures your Supabase database for full real-data operation
-- with the University Attendance Management System

-- ============================================
-- 1. SCHEMA FIXES
-- ============================================

-- Add missing programme column for students
ALTER TABLE users ADD COLUMN IF NOT EXISTS programme TEXT;

-- Fix QR codes table - make time_slot_id nullable to avoid FK issues
ALTER TABLE qr_codes ALTER COLUMN time_slot_id DROP NOT NULL;

-- Fix attendance records - make time_slot_id nullable
ALTER TABLE attendance_records ALTER COLUMN time_slot_id DROP NOT NULL;

-- ============================================
-- 2. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- USERS TABLE POLICIES
-- Allow all authenticated users to view all users (needed for dropdowns, lists, etc.)
DROP POLICY IF EXISTS "Authenticated users can view all users" ON users;
CREATE POLICY "Authenticated users can view all users" 
ON users FOR SELECT TO authenticated USING (true);

-- Allow admins to delete users
DROP POLICY IF EXISTS "Admins can delete users" ON users;
CREATE POLICY "Admins can delete users" 
ON users FOR DELETE TO authenticated 
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- QR CODES TABLE POLICIES
-- Teachers can create QR codes
DROP POLICY IF EXISTS "Teachers can create QR codes" ON qr_codes;
CREATE POLICY "Teachers can create QR codes" 
ON qr_codes FOR INSERT TO authenticated 
WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'));

-- Teachers can manage their own QR codes
DROP POLICY IF EXISTS "Teachers can manage own QR codes" ON qr_codes;
CREATE POLICY "Teachers can manage own QR codes" 
ON qr_codes FOR ALL TO authenticated 
USING (teacher_id = auth.uid());

-- ATTENDANCE RECORDS TABLE POLICIES
-- Students can mark their own attendance
DROP POLICY IF EXISTS "Students can mark attendance" ON attendance_records;
CREATE POLICY "Students can mark attendance" 
ON attendance_records FOR INSERT TO authenticated 
WITH CHECK (student_id = auth.uid());

-- Students can view their own attendance
DROP POLICY IF EXISTS "Students can view own attendance" ON attendance_records;
CREATE POLICY "Students can view own attendance" 
ON attendance_records FOR SELECT TO authenticated 
USING (student_id = auth.uid());

-- Teachers can view all attendance records
DROP POLICY IF EXISTS "Teachers can view all attendance" ON attendance_records;
CREATE POLICY "Teachers can view all attendance" 
ON attendance_records FOR SELECT TO authenticated 
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'));

-- Teachers can manage all attendance records (mark as present/absent)
DROP POLICY IF EXISTS "Teachers can manage all attendance" ON attendance_records;
CREATE POLICY "Teachers can manage all attendance" 
ON attendance_records FOR ALL TO authenticated 
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'));

-- Admins can view all attendance records
DROP POLICY IF EXISTS "Admins can view all attendance" ON attendance_records;
CREATE POLICY "Admins can view all attendance" 
ON attendance_records FOR SELECT TO authenticated 
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- SEMESTERS TABLE POLICIES
-- All authenticated users can read semesters
DROP POLICY IF EXISTS "Enable read access for all users" ON semesters;
CREATE POLICY "Enable read access for all users" 
ON semesters FOR SELECT TO authenticated USING (true);

-- SECTIONS TABLE POLICIES
-- All authenticated users can read sections
DROP POLICY IF EXISTS "Enable read access for all users" ON sections;
CREATE POLICY "Enable read access for all users" 
ON sections FOR SELECT TO authenticated USING (true);

-- SUBJECTS TABLE POLICIES
-- All authenticated users can read subjects
DROP POLICY IF EXISTS "Enable read access for all users" ON subjects;
CREATE POLICY "Enable read access for all users" 
ON subjects FOR SELECT TO authenticated USING (true);

-- TIME SLOTS TABLE POLICIES
-- Teachers can manage time slots
DROP POLICY IF EXISTS "Teachers can manage time slots" ON time_slots;
CREATE POLICY "Teachers can manage time slots" 
ON time_slots FOR ALL TO authenticated 
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'))
WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'));

-- ============================================
-- 3. PERFORMANCE INDEXES
-- ============================================

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_qr_codes_teacher_id ON qr_codes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_qr_codes_expires_at ON qr_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_attendance_records_qr_code_id ON attendance_records(qr_code_id);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- ============================================
-- 4. HELPER FUNCTIONS (OPTIONAL)
-- ============================================

-- Function to count users by role
CREATE OR REPLACE FUNCTION get_user_count_by_role(user_role TEXT)
RETURNS INTEGER AS $$
BEGIN
    RETURN (SELECT COUNT(*) FROM users WHERE role = user_role);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate student attendance percentage
CREATE OR REPLACE FUNCTION get_student_attendance_percentage(student_uuid UUID)
RETURNS NUMERIC AS $$
DECLARE
    total_present INTEGER;
    total_absent INTEGER;
    total_classes INTEGER;
BEGIN
    SELECT 
        COUNT(*) FILTER (WHERE status = 'present')::INTEGER,
        COUNT(*) FILTER (WHERE status = 'absent')::INTEGER,
        COUNT(*)::INTEGER
    INTO total_present, total_absent, total_classes
    FROM attendance_records
    WHERE student_id = student_uuid;
    
    IF total_classes = 0 THEN
        RETURN 0;
    END IF;
    
    RETURN ROUND((total_present::NUMERIC / total_classes::NUMERIC) * 100, 2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Show all tables with RLS enabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Show count of policies created
SELECT COUNT(*) as total_policies 
FROM pg_policies 
WHERE schemaname = 'public';

-- ============================================
-- COMPLETION MESSAGE
-- ============================================

SELECT '✅ Supabase Real-Data Configuration Complete!' as status,
       'All RLS policies have been created successfully' as message,
       'Your system is now ready for production use' as next_step;
