# 🧪 QR ATTENDANCE QUICK TEST GUIDE

**Quick 5-minute test to verify real data insertion**

---

## 🎯 TEST OVERVIEW

This test verifies that when a student scans a QR code, their attendance is **actually saved to your Supabase database**.

---

## ✅ PREREQUISITES

Before testing, ensure you have:

1. ✅ **Admin account** (already created)
2. ✅ **Teacher account** (create from admin panel)
3. ✅ **Student account** (self-register or create from admin)
4. ✅ **QR Code generated** by teacher

---

## 📋 STEP-BY-STEP TEST

### **Step 1: Create Test Data**

#### **A. Login as Teacher**
```
URL: http://localhost:3000/login
Email: [teacher-email]
Password: [teacher-password]
```

#### **B. Generate QR Code**
1. Go to: **QR Generator** (sidebar)
2. Select:
   - Subject: Mathematics
   - Duration: 5 minutes
3. Click: **"Generate QR Code"**
4. **Screenshot the QR code** (you'll need it in next step)

---

### **Step 2: Student Scans QR**

#### **A. Login as Student**
```
Open new incognito window
URL: http://localhost:3000/login
Email: [student-email]
Password: [student-password]
```

#### **B. Go to Attendance Page**
```
URL: http://localhost:3000/student/attendance
Or: Dashboard → Mark Attendance
```

#### **C. Grant Camera Permission**
1. Click "Allow Camera Access"
2. Browser will ask for permission
3. Click "Allow"

#### **D. Scan the QR Code**
1. Hold phone/laptop with teacher's QR code visible
2. Point camera at QR code
3. Keep steady until you see green checkmark ✅

---

### **Step 3: Verify Success**

#### **Immediate Visual Feedback:**

You should see:
```
╔═══════════════════════════════════════╗
║                                       ║
║    ✅ Attendance Marked!              ║
║                                       ║
║    Subject: Mathematics • 10:30 AM    ║
║    Saved to database ✓                ║
║                                       ║
╚═══════════════════════════════════════╝
```

**Also:**
- Green notification at top of screen
- Bounce animation
- Shows exact time
- Auto-dismisses after 3 seconds

---

### **Step 4: Check Database**

#### **A. Open Supabase Dashboard**
```
URL: https://app.supabase.com/
Select your project: zoqdtiscfyieyiqtlbmm
```

#### **B. Go to Table Editor**
1. Click **"Table Editor"** (left sidebar)
2. Select **"attendance_records"** table

#### **C. Verify New Record**

Look for the most recent row:
- `date`: Today's date (2026-03-13)
- `status`: "present"
- `student_id`: Should match your student's UUID
- `qr_code_id`: Should match the QR code's UUID
- `created_at`: Current timestamp

---

### **Step 5: Run Verification Query**

In Supabase **SQL Editor**, run:

```sql
-- Get latest attendance records
SELECT 
  ar.id,
  ar.student_id,
  ar.date,
  ar.status,
  ar.qr_code_id,
  ar.created_at,
  u.name as student_name,
  u.email as student_email
FROM attendance_records ar
JOIN users u ON ar.student_id = u.id
ORDER BY ar.created_at DESC
LIMIT 5;
```

**Expected Result:**

| id | student_id | date | status | qr_code_id | created_at | student_name | student_email |
|----|------------|------|--------|------------|------------|--------------|---------------|
| abc... | xyz... | 2026-03-13 | present | qr123... | 2026-03-13 10:30:45+00 | John Student | john@student.edu |

---

## ✅ SUCCESS CRITERIA

Your system is working correctly if:

### **Visual Feedback:**
- [ ] Green success popup appears
- [ ] Shows "Attendance Marked" message
- [ ] Displays subject name
- [ ] Shows current time
- [ ] Says "Saved to database ✓"

### **Database Verification:**
- [ ] New row in `attendance_records` table
- [ ] Correct student ID
- [ ] Status = 'present'
- [ ] Date = today
- [ ] Timestamp matches scan time

### **Console Logs:**
Open browser DevTools (F12) and check console:

You should see:
```
📊 Recording attendance with data: {...}
📡 Inserting attendance record into Supabase...
✅ Attendance saved successfully! {...}
```

---

## ⚠️ TROUBLESHOOTING

### **Problem: Camera not working**

**Check:**
1. Browser permissions (site settings → camera)
2. HTTPS required (or localhost)
3. Camera not used by another app

**Solution:**
```javascript
// In browser console, check:
navigator.mediaDevices.getUserMedia({ video: true })
  .then(() => console.log('✅ Camera accessible'))
  .catch(err => console.error('❌ Camera error:', err));
```

### **Problem: "Invalid QR code"**

**Possible causes:**
- QR expired (5 min limit)
- QR not in database
- Wrong format

**Solution:**
1. Teacher: Generate fresh QR
2. Check `qr_codes` table has the QR
3. Student: Scan immediately

### **Problem: "Error recording attendance"**

**Check RLS policies:**
```sql
-- Run in Supabase SQL Editor
SELECT * FROM pg_policies 
WHERE tablename = 'attendance_records';
```

**Fix:** Run the RLS setup script:
```bash
# Copy supabase-real-data-setup.sql
# Paste in Supabase SQL Editor
# Run it
```

---

## 🎯 EXPECTATED CONSOLE OUTPUT

When scanning succeeds, open DevTools (F12) → Console:

```
Looking up QR code with sessionId: abc-123-def-456
Found QR code by ID lookup
QR Code found: { id: "abc-123", payload: "...", ... }

📊 Recording attendance with data: {
  student_id: "xyz-789",
  time_slot_id: null,
  date: "2026-03-13",
  status: "present",
  qr_code_id: "abc-123",
  created_at: "2026-03-13T10:30:45.123Z"
}

📡 Inserting attendance record into Supabase...

✅ Attendance saved successfully! {
  id: "new-record-uuid",
  student_id: "xyz-789",
  time_slot_id: null,
  date: "2026-03-13",
  status: "present",
  qr_code_id: "abc-123",
  created_at: "2026-03-13T10:30:45.123Z"
}
```

---

## 📱 MOBILE TESTING

### **Test on Phone:**

1. **Get Your Network IP:**
   ```bash
   # Windows
   ipconfig
   
   # Look for IPv4 Address
   # Example: 192.168.1.100
   ```

2. **Access from Phone:**
   ```
   URL: http://192.168.1.100:3000/student/attendance
   ```

3. **Grant Camera Permission:**
   - Tap "Allow" when prompted
   - Point phone camera at QR on laptop screen

4. **Verify:**
   - Same success message as desktop
   - Check database shows same record

---

## 🔍 ADVANCED VERIFICATION

### **Check Complete Data Flow:**

Run this comprehensive query in Supabase:

```sql
SELECT 
  ar.id as attendance_id,
  ar.date,
  ar.status,
  ar.created_at as scan_time,
  
  -- Student info
  stu.name as student_name,
  stu.email as student_email,
  stu.student_id as enrollment_id,
  
  -- QR code info
  qr.id as qr_id,
  qr.created_at as qr_generated_at,
  qr.expires_at as qr_expires_at,
  
  -- Teacher who generated QR
  teach.name as teacher_name,
  teach.email as teacher_email
  
FROM attendance_records ar
JOIN users stu ON ar.student_id = stu.id
JOIN qr_codes qr ON ar.qr_code_id = qr.id
JOIN users teach ON qr.teacher_id = teach.id
ORDER BY ar.created_at DESC
LIMIT 10;
```

**Expected Output:**

```
attendance_id | date | status | scan_time | student_name | student_email | enrollment_id | qr_id | qr_generated_at | qr_expires_at | teacher_name | teacher_email
--------------|------|--------|-----------|--------------|---------------|---------------|-------|-----------------|---------------|--------------|--------------
uuid-here     | 2026-03-13 | present | 10:30:45 | John Student | john@stu.edu | STU001 | qr-uuid | 10:25:00 | 10:30:00 | Jane Teacher | jane@teach.edu
```

This shows the **complete chain**:
- Who scanned (student)
- When they scanned (timestamp)
- Which QR they scanned (QR code details)
- Who generated the QR (teacher)

---

## ✨ SUCCESS CONFIRMATION

If all checks pass, you can confirm:

✅ **Real data is being inserted into Supabase**  
✅ **QR scanning works on mobile devices**  
✅ **Attendance records persist in database**  
✅ **System is production-ready**  

---

## 📞 NEED HELP?

If tests fail:

1. **Check browser console** (F12) for errors
2. **Check Supabase logs** (Settings → Logs)
3. **Verify RLS policies** are configured
4. **Run verification script**: `node verify-real-data.js`

---

**Status:** Ready to test!  
**Estimated Time:** 5 minutes  
**Difficulty:** Easy
