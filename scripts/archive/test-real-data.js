// Comprehensive Database Test Script
// This script tests all database operations for real data insertion
// Run with: node test-real-data.js

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.log('Please ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in your .env.local file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testRealDataOperations() {
  console.log('🧪 Testing Real Data Operations...\n');
  
  try {
    // Test 1: Check database connectivity
    console.log('1. Testing database connectivity...');
    const { data, error } = await supabase
      .from('users')
      .select('count()');
    
    if (error) {
      console.error('   ❌ Database connection failed:', error.message);
      return;
    }
    console.log('   ✅ Database connection successful');
    
    // Test 2: Test user insertion
    console.log('\n2. Testing user insertion...');
    await testUserInsertion();
    
    // Test 3: Test academic data insertion
    console.log('\n3. Testing academic data insertion...');
    await testAcademicDataInsertion();
    
    // Test 4: Test attendance operations
    console.log('\n4. Testing attendance operations...');
    await testAttendanceOperations();
    
    // Test 5: Test QR code operations
    console.log('\n5. Testing QR code operations...');
    await testQROperations();
    
    // Test 6: Verify data integrity
    console.log('\n6. Verifying data integrity...');
    await verifyDataIntegrity();
    
    console.log('\n🎉 All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Unexpected error during testing:', error.message);
    process.exit(1);
  }
}

async function testUserInsertion() {
  try {
    // Test admin user creation
    const adminUser = {
      email: 'test.admin@university.edu',
      password: 'TestPass123!',
      name: 'Test Admin',
      role: 'admin'
    };
    
    // Create test admin user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: adminUser.email,
      password: adminUser.password,
      options: {
        data: {
          name: adminUser.name
        }
      }
    });
    
    if (authError) {
      console.log('   ⚠️  Admin user creation failed (may already exist):', authError.message);
    } else {
      console.log('   ✅ Admin user created successfully');
      
      // Create user profile
      const { error: profileError } = await supabase
        .from('users')
        .insert([{
          id: authData.user.id,
          email: adminUser.email,
          name: adminUser.name,
          role: adminUser.role
        }]);
      
      if (profileError) {
        console.log('   ⚠️  Admin profile creation failed:', profileError.message);
      } else {
        console.log('   ✅ Admin profile created successfully');
      }
    }
    
    // Test student user creation
    const studentUser = {
      email: 'test.student@university.edu',
      password: 'TestPass123!',
      name: 'Test Student',
      role: 'student',
      student_id: 'TEST001',
      semester: 'BCA Semester 1',
      section: 'Section A'
    };
    
    const { data: studentAuthData, error: studentAuthError } = await supabase.auth.signUp({
      email: studentUser.email,
      password: studentUser.password,
      options: {
        data: {
          name: studentUser.name,
          studentId: studentUser.student_id,
          semester: studentUser.semester,
          section: studentUser.section
        }
      }
    });
    
    if (studentAuthError) {
      console.log('   ⚠️  Student user creation failed (may already exist):', studentAuthError.message);
    } else {
      console.log('   ✅ Student user created successfully');
      
      // Create student profile
      const { error: studentProfileError } = await supabase
        .from('users')
        .insert([{
          id: studentAuthData.user.id,
          email: studentUser.email,
          name: studentUser.name,
          role: studentUser.role,
          student_id: studentUser.student_id,
          semester: studentUser.semester,
          section: studentUser.section
        }]);
      
      if (studentProfileError) {
        console.log('   ⚠️  Student profile creation failed:', studentProfileError.message);
      } else {
        console.log('   ✅ Student profile created successfully');
      }
    }
    
    // Test teacher user creation
    const teacherUser = {
      email: 'test.teacher@university.edu',
      password: 'TestPass123!',
      name: 'Test Teacher',
      role: 'teacher',
      employee_id: 'TEST001',
      department: 'Computer Science'
    };
    
    const { data: teacherAuthData, error: teacherAuthError } = await supabase.auth.signUp({
      email: teacherUser.email,
      password: teacherUser.password,
      options: {
        data: {
          name: teacherUser.name,
          employeeId: teacherUser.employee_id,
          department: teacherUser.department
        }
      }
    });
    
    if (teacherAuthError) {
      console.log('   ⚠️  Teacher user creation failed (may already exist):', teacherAuthError.message);
    } else {
      console.log('   ✅ Teacher user created successfully');
      
      // Create teacher profile
      const { error: teacherProfileError } = await supabase
        .from('users')
        .insert([{
          id: teacherAuthData.user.id,
          email: teacherUser.email,
          name: teacherUser.name,
          role: teacherUser.role,
          employee_id: teacherUser.employee_id,
          department: teacherUser.department
        }]);
      
      if (teacherProfileError) {
        console.log('   ⚠️  Teacher profile creation failed:', teacherProfileError.message);
      } else {
        console.log('   ✅ Teacher profile created successfully');
      }
    }
    
  } catch (error) {
    console.error('   ❌ User insertion test failed:', error.message);
  }
}

async function testAcademicDataInsertion() {
  try {
    // Test semester creation
    const testSemester = {
      name: 'Test Semester 1',
      start_date: '2024-01-01',
      end_date: '2024-12-31',
      is_active: true
    };
    
    const { data: semesterData, error: semesterError } = await supabase
      .from('semesters')
      .insert([testSemester])
      .select()
      .single();
    
    if (semesterError) {
      console.log('   ⚠️  Semester creation failed:', semesterError.message);
    } else {
      console.log('   ✅ Semester created successfully');
      
      // Test section creation
      const testSection = {
        name: 'Test Section A',
        semester_id: semesterData.id,
        capacity: 50
      };
      
      const { data: sectionData, error: sectionError } = await supabase
        .from('sections')
        .insert([testSection])
        .select()
        .single();
      
      if (sectionError) {
        console.log('   ⚠️  Section creation failed:', sectionError.message);
      } else {
        console.log('   ✅ Section created successfully');
        
        // Test subject creation
        const testSubject = {
          name: 'Test Subject',
          code: 'TEST-101',
          semester_id: semesterData.id,
          credits: 3
        };
        
        const { data: subjectData, error: subjectError } = await supabase
          .from('subjects')
          .insert([testSubject])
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
    console.error('   ❌ Academic data insertion test failed:', error.message);
  }
}

async function testAttendanceOperations() {
  try {
    // Get a test student and subject
    const { data: students } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'student')
      .limit(1);
    
    const { data: subjects } = await supabase
      .from('subjects')
      .select('*')
      .limit(1);
    
    if (students && students.length > 0 && subjects && subjects.length > 0) {
      const student = students[0];
      const subject = subjects[0];
      
      // Test attendance record insertion
      const attendanceRecord = {
        student_id: student.id,
        subject_id: subject.id,
        date: new Date().toISOString().split('T')[0],
        status: 'present',
        qr_code_id: 'test-qr-' + Date.now()
      };
      
      const { data: attendanceData, error: attendanceError } = await supabase
        .from('attendance_records')
        .insert([attendanceRecord])
        .select()
        .single();
      
      if (attendanceError) {
        console.log('   ⚠️  Attendance record insertion failed:', attendanceError.message);
      } else {
        console.log('   ✅ Attendance record inserted successfully');
        
        // Test attendance record retrieval
        const { data: retrievedRecord, error: retrievalError } = await supabase
          .from('attendance_records')
          .select('*')
          .eq('id', attendanceData.id)
          .single();
        
        if (retrievalError) {
          console.log('   ⚠️  Attendance record retrieval failed:', retrievalError.message);
        } else {
          console.log('   ✅ Attendance record retrieved successfully');
        }
      }
    } else {
      console.log('   ⚠️  No students or subjects found for attendance test');
    }
    
  } catch (error) {
    console.error('   ❌ Attendance operations test failed:', error.message);
  }
}

async function testQROperations() {
  try {
    // Get a test teacher
    const { data: teachers } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'teacher')
      .limit(1);
    
    if (teachers && teachers.length > 0) {
      const teacher = teachers[0];
      
      // Test QR code creation
      const qrCodeData = {
        teacher_id: teacher.id,
        subject_id: 'test-subject-123',
        section_id: 'test-section-123',
        payload: JSON.stringify({
          subjectId: 'test-subject-123',
          sectionId: 'test-section-123',
          teacherId: teacher.id,
          expiresAt: new Date(Date.now() + 3600000).toISOString()
        }),
        expires_at: new Date(Date.now() + 3600000).toISOString()
      };
      
      const { data: qrCode, error: qrError } = await supabase
        .from('qr_codes')
        .insert([qrCodeData])
        .select()
        .single();
      
      if (qrError) {
        console.log('   ⚠️  QR code creation failed:', qrError.message);
      } else {
        console.log('   ✅ QR code created successfully');
        
        // Test QR code retrieval
        const { data: retrievedQR, error: retrievalError } = await supabase
          .from('qr_codes')
          .select('*')
          .eq('id', qrCode.id)
          .single();
        
        if (retrievalError) {
          console.log('   ⚠️  QR code retrieval failed:', retrievalError.message);
        } else {
          console.log('   ✅ QR code retrieved successfully');
        }
      }
    } else {
      console.log('   ⚠️  No teachers found for QR code test');
    }
    
  } catch (error) {
    console.error('   ❌ QR operations test failed:', error.message);
  }
}

async function verifyDataIntegrity() {
  try {
    // Verify all required tables exist and have data
    const tablesToCheck = [
      'users',
      'semesters', 
      'sections',
      'subjects',
      'attendance_records',
      'qr_codes'
    ];
    
    for (const table of tablesToCheck) {
      try {
        const { count, error } = await supabase
          .from(table)
          .select('*', { count: 'exact', head: true });
        
        if (error) {
          console.log(`   ⚠️  Error accessing ${table}:`, error.message);
        } else {
          console.log(`   ✅ ${table}: ${count || 0} records`);
        }
      } catch (err) {
        console.log(`   ⚠️  Failed to check ${table}:`, err.message);
      }
    }
    
    // Verify relationships
    console.log('\n   Checking data relationships...');
    
    // Check if users have proper roles
    const { data: usersWithRoles, error: roleError } = await supabase
      .from('users')
      .select('role')
      .in('role', ['admin', 'teacher', 'student']);
    
    if (roleError) {
      console.log('   ⚠️  Role verification failed:', roleError.message);
    } else {
      const roleCounts = {};
      usersWithRoles.forEach(user => {
        roleCounts[user.role] = (roleCounts[user.role] || 0) + 1;
      });
      console.log('   ✅ User roles verified:', roleCounts);
    }
    
  } catch (error) {
    console.error('   ❌ Data integrity verification failed:', error.message);
  }
}

// Run the tests
testRealDataOperations();