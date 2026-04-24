# 📊 SUPABASE SETUP GUIDE - Complete Real Data Configuration

## 🎯 What You Need to Configure in Supabase

This guide covers everything you need to set up in your Supabase dashboard to make your University Attendance System fully functional with real data.

---

## ✅ CURRENT STATUS

**Your Supabase Project:** `zoqdtiscfyieyiqtlbmm`  
**Connection Status:** ✅ Connected (credentials configured)  
**Database Schema:** ✅ Tables created  
**RLS Policies:** ⚠️ Partially configured (needs updates)  

---

## 🔧 CRITICAL UPDATES NEEDED IN SUPABASE

### **1. Row Level Security (RLS) Policies** ⚠️

Your current RLS policies are too restrictive. Here's what needs to be updated:

#### **A. Users Table - Add These Policies:**

Run this SQL in Supabase **SQL Editor**:

```sql
-- Allow authenticated users to read all users (needed for dropdowns, etc.)
CREATE POLICY "Authenticated users can view all users" 
ON users FOR SELECT 
TO authenticated 
USING (true);

-- Allow admins to delete users
CREATE POLICY "Admins can delete users" 
ON users FOR DELETE 
TO authenticated 
USING (EXISTS (
  SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
));
```

#### **B. QR Codes Table - Fix Foreign Key Issue:**

The `time_slot_id` foreign key is causing issues. Update the constraint:

```sql
-- Make time_slot_id nullable temporarily OR allow inserts without it
ALTER TABLE qr_codes ALTER COLUMN time_slot_id DROP NOT NULL;

-- Or add a policy that allows teachers to insert QR codes
CREATE POLICY "Teachers can create QR codes" 
ON qr_codes FOR INSERT 
TO authenticated 
WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher')
);
```

#### **C. Attendance Records Table - Fix Foreign Key:**

```sql
-- Option 1: Make time_slot_id nullable
ALTER TABLE attendance_records ALTER COLUMN time_slot_id DROP NOT NULL;

-- Option 2: Add policy for students to insert attendance
CREATE POLICY "Students can mark attendance" 
ON attendance_records FOR INSERT 
TO authenticated 
WITH CHECK (student_id = auth.uid());

-- Allow teachers to view all attendance
CREATE POLICY "Teachers can view all attendance" 
ON attendance_records FOR SELECT 
TO authenticated 
USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher')
);

-- Allow admins to view all attendance
CREATE POLICY "Admins can view all attendance" 
ON attendance_records FOR SELECT 
TO authenticated 
USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);
```

---

### **2. Email Authentication Settings** 📧

Configure email settings to avoid confirmation issues:

#### **Steps:**
1. Go to **Authentication → Providers**
2. Click **Email** provider
3. **Disable email confirmations** (for testing):
   - Toggle off **"Confirm email"**
   - This allows immediate login after registration

#### **OR Enable Custom SMTP** (for production):
```
SMTP Host: your-smtp-host.com
SMTP Port: 587
SMTP Username: your-email@domain.com
SMTP Password: your-password
From Email: noreply@yourdomain.com
```

---

### **3. Database Schema Updates** 🗄️

#### **Add Missing Columns:**

The `users` table needs a `programme` column for student registration:

```sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS programme TEXT;
```

#### **Add Triggers for Automatic Timestamps:**

```sql
-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to users table
ALTER TABLE users ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

---

### **4. Storage Setup** (Optional - for avatars, documents) 📁

If you want to support profile pictures or file uploads:

#### **Create Storage Bucket:**

```sql
-- Create bucket via SQL or UI
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true);

-- RLS Policies for avatars
CREATE POLICY "Users can upload own avatar" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'avatars' AND owner = auth.uid());

CREATE POLICY "Users can update own avatar" 
ON storage.objects FOR UPDATE 
TO authenticated 
USING (bucket_id = 'avatars' AND owner = auth.uid());

CREATE POLICY "Anyone can view avatars" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'artists');
```

---

### **5. Admin User Setup** 👤

You already have an admin user, but here's how to verify:

#### **Check Admin in Supabase Dashboard:**

1. Go to **Authentication → Users**
2. Find: `admin.1773383049966@university.edu`
3. Verify email is confirmed (green checkmark)
4. Check `users` table has matching record with `role = 'admin'`

#### **If Admin Missing, Run:**

```sql
-- First create auth user via Dashboard or API
-- Then add to users table:
INSERT INTO users (id, email, name, role)
VALUES ('YOUR-AUTH-USER-ID', 'admin@university.edu', 'Admin User', 'admin');
```

---

### **6. Database Functions** (Optional but Recommended) ⚡

Add helper functions for common operations:

```sql
-- Function to get user count by role
CREATE OR REPLACE FUNCTION get_user_count_by_role(user_role TEXT)
RETURNS INTEGER AS $$
BEGIN
    RETURN (SELECT COUNT(*) FROM users WHERE role = user_role);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get attendance percentage for a student
CREATE OR REPLACE FUNCTION get_attendance_percentage(student_uuid UUID)
RETURNS NUMERIC AS $$
DECLARE
    total_classes INTEGER;
    attended_classes INTEGER;
BEGIN
    SELECT COUNT(*) INTO total_classes
    FROM time_slots ts
    JOIN attendance_records ar ON ar.time_slot_id = ts.id
    WHERE ts.teacher_id IS NOT NULL;
    
    SELECT COUNT(*) INTO attended_classes
    FROM attendance_records ar
    WHERE ar.student_id = student_uuid AND ar.status = 'present';
    
    IF total_classes = 0 THEN
        RETURN 0;
    END IF;
    
    RETURN (attended_classes::NUMERIC / total_classes::NUMERIC) * 100;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## 📋 QUICK FIX SCRIPT

Run this complete SQL script in Supabase SQL Editor to fix most issues:

```sql
-- ============================================
-- COMPLETE SUPABASE FIX SCRIPT
-- ============================================

-- 1. Add missing column
ALTER TABLE users ADD COLUMN IF NOT EXISTS programme TEXT;

-- 2. Fix QR codes table
ALTER TABLE qr_codes ALTER COLUMN time_slot_id DROP NOT NULL;

-- 3. Fix attendance records table
ALTER TABLE attendance_records ALTER COLUMN time_slot_id DROP NOT NULL;

-- 4. Add comprehensive RLS policies

-- Users: Allow viewing all users
DROP POLICY IF EXISTS "Authenticated users can view all users" ON users;
CREATE POLICY "Authenticated users can view all users" 
ON users FOR SELECT TO authenticated USING (true);

-- Users: Admin delete
DROP POLICY IF EXISTS "Admins can delete users" ON users;
CREATE POLICY "Admins can delete users" 
ON users FOR DELETE TO authenticated 
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- QR Codes: Teachers can create
DROP POLICY IF EXISTS "Teachers can create QR codes" ON qr_codes;
CREATE POLICY "Teachers can create QR codes" 
ON qr_codes FOR INSERT TO authenticated 
WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'));

-- QR Codes: Teachers can manage their own
DROP POLICY IF EXISTS "Teachers can manage own QR codes" ON qr_codes;
CREATE POLICY "Teachers can manage own QR codes" 
ON qr_codes FOR ALL TO authenticated 
USING (teacher_id = auth.uid());

-- Attendance: Students can mark
DROP POLICY IF EXISTS "Students can mark attendance" ON attendance_records;
CREATE POLICY "Students can mark attendance" 
ON attendance_records FOR INSERT TO authenticated 
WITH CHECK (student_id = auth.uid());

-- Attendance: Students can view own
DROP POLICY IF EXISTS "Students can view own attendance" ON attendance_records;
CREATE POLICY "Students can view own attendance" 
ON attendance_records FOR SELECT TO authenticated 
USING (student_id = auth.uid());

-- Attendance: Teachers can view all
DROP POLICY IF EXISTS "Teachers can view all attendance" ON attendance_records;
CREATE POLICY "Teachers can view all attendance" 
ON attendance_records FOR SELECT TO authenticated 
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'));

-- Attendance: Teachers can manage all
DROP POLICY IF EXISTS "Teachers can manage all attendance" ON attendance_records;
CREATE POLICY "Teachers can manage all attendance" 
ON attendance_records FOR ALL TO authenticated 
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'));

-- Attendance: Admins can view all
DROP POLICY IF EXISTS "Admins can view all attendance" ON attendance_records;
CREATE POLICY "Admins can view all attendance" 
ON attendance_records FOR SELECT TO authenticated 
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- Semesters: Everyone can read
DROP POLICY IF EXISTS "Enable read access for all users" ON semesters;
CREATE POLICY "Enable read access for all users" 
ON semesters FOR SELECT TO authenticated USING (true);

-- Sections: Everyone can read
DROP POLICY IF EXISTS "Enable read access for all users" ON sections;
CREATE POLICY "Enable read access for all users" 
ON sections FOR SELECT TO authenticated USING (true);

-- Subjects: Everyone can read
DROP POLICY IF EXISTS "Enable read access for all users" ON subjects;
CREATE POLICY "Enable read access for all users" 
ON subjects FOR SELECT TO authenticated USING (true);

-- Time Slots: Teachers can manage
DROP POLICY IF EXISTS "Teachers can manage time slots" ON time_slots;
CREATE POLICY "Teachers can manage time slots" 
ON time_slots FOR ALL TO authenticated 
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'))
WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'));

-- 5. Add useful indexes
CREATE INDEX IF NOT EXISTS idx_qr_codes_teacher_id ON qr_codes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_qr_codes_expires_at ON qr_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_attendance_records_qr_code_id ON attendance_records(qr_code_id);

-- Done!
SELECT '✅ Supabase configuration complete!' as status;
```

---

## 🔍 VERIFICATION CHECKLIST

After running the SQL scripts above, verify:

- [ ] RLS is enabled on all tables
- [ ] All policies are created successfully
- [ ] No SQL errors in console
- [ ] Can query all tables from SQL editor
- [ ] Email confirmation is disabled (or SMTP configured)
- [ ] Admin user exists in both Auth and users table
- [ ] Service Role Key is saved in `.env.local`

---

## 🎯 STEP-BY-STEP INSTRUCTIONS

### **Step 1: Open Supabase Dashboard**
1. Go to https://app.supabase.com/
2. Select your project: `zoqdtiscfyieyiqtlbmm`

### **Step 2: Disable Email Confirmation**
1. **Authentication → Providers → Email**
2. Toggle off **"Confirm email"**
3. Click **Save**

### **Step 3: Run SQL Fix Script**
1. **SQL Editor** (left sidebar)
2. Click **New Query**
3. Paste the complete SQL script from above
4. Click **Run** (or Ctrl+Enter / Cmd+Enter)
5. Verify you see: `✅ Supabase configuration complete!`

### **Step 4: Verify Admin User**
1. **Authentication → Users**
2. Find your admin: `admin.1773383049966@university.edu`
3. Should have green checkmark (confirmed)

### **Step 5: Test Login**
1. Go to http://localhost:3000/login
2. Login with admin credentials
3. Should reach admin dashboard successfully

---

## 🚨 COMMON ISSUES & SOLUTIONS

### **Issue 1: "Invalid login credentials"**
**Solution:** Check email confirmation in Supabase
- Go to Authentication → Users
- If email not confirmed, click three dots → Confirm user
- Or disable email confirmation entirely

### **Issue 2: "Row-level security policy violation"**
**Solution:** Run the RLS fix script above
- Policies might be too restrictive
- Need to add broader SELECT permissions

### **Issue 3: "Foreign key constraint failed"**
**Solution:** Either:
- Make `time_slot_id` nullable (in script above)
- OR create proper time_slots before QR codes

### **Issue 4: "User exists in Auth but not in users table"**
**Solution:**
```sql
-- Find the user ID
SELECT id FROM auth.users WHERE email = 'your-email@example.com';

-- Insert into users table
INSERT INTO users (id, email, name, role)
VALUES ('THE-ID-FROM-AUTH', 'your-email@example.com', 'Name', 'role');
```

---

## 📊 DATABASE STRUCTURE SUMMARY

Your system uses these tables:

1. **users** - All user accounts (admin/teacher/student)
2. **semesters** - Academic terms
3. **sections** - Class groups within semesters
4. **subjects** - Courses
5. **time_slots** - Scheduled classes
6. **qr_codes** - Generated QR codes for attendance
7. **attendance_records** - Student attendance data

All tables have RLS enabled for security.

---

## 🔐 SECURITY BEST PRACTICES

1. **Never expose Service Role Key in frontend code**
   - Only use in server-side operations
   - Store in `.env.local` (already done ✅)

2. **Use Anon Key for client-side operations**
   - Your app does this correctly ✅

3. **RLS should be enabled on all sensitive tables**
   - Already enabled ✅
   - Just need to fine-tune policies

4. **Regular backups**
   - Go to Settings → Database
   - Enable automated backups

5. **Monitor usage**
   - Check Dashboard → Activity
   - Set up alerts for unusual activity

---

## 🎉 AFTER COMPLETION

Once you've completed all steps above:

✅ **Admin can:**
- View dashboard with real statistics
- Create/manage teachers and students
- View all attendance records
- Access all admin features

✅ **Teachers can:**
- Generate QR codes (saved to database)
- Mark attendance for their classes
- View attendance reports
- Manage their schedules

✅ **Students can:**
- Self-register (account created in Auth + users table)
- Scan QR codes to mark attendance
- View their attendance history
- Access their profile and schedule

---

## 📞 NEED HELP?

If you encounter issues:

1. **Check Browser Console** (F12)
   - Look for error messages
   - Check network tab for failed requests

2. **Check Supabase Logs**
   - Go to Settings → Logs
   - Filter by table or operation

3. **Test Individual Queries**
   - Use SQL Editor in Supabase
   - Test queries manually

4. **Verify Environment Variables**
   - Check `.env.local` has correct keys
   - Restart dev server after changes

---

**📅 Last Updated:** March 13, 2026  
**✅ Status:** Ready for configuration  
**🔧 Next Step:** Run the SQL fix script in Supabase
