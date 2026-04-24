const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.xAH8KVA3YJ3GaGe6NR_XN6u3q9W5dwwLj6Tm3JMo02w';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testAttendanceInsertion() {
  console.log('Testing attendance record insertion...\n');

  try {
    // Test 1: Check if qr_codes table has records
    console.log('1. Checking QR codes in the database...');
    const { data: qrCodes, error: qrError } = await supabase
      .from('qr_codes')
      .select('*')
      .limit(5);
    
    if (qrError) {
      console.error('Error fetching QR codes:', qrError.message);
      return;
    }
    
    console.log(`Found ${qrCodes.length} QR code records`);
    if (qrCodes.length > 0) {
      console.log('Sample QR code:', qrCodes[0]);
    }

    // Test 2: Check if attendance_records table exists and has records
    console.log('\n2. Checking attendance records in the database...');
    const { data: attendanceRecords, error: attError } = await supabase
      .from('attendance_records')
      .select('*')
      .limit(5);
    
    if (attError) {
      console.error('Error fetching attendance records:', attError.message);
      return;
    }
    
    console.log(`Found ${attendanceRecords.length} attendance records`);
    if (attendanceRecords.length > 0) {
      console.log('Sample attendance record:', attendanceRecords[0]);
    }

    // Test 3: Check if there are matching QR code IDs in attendance records
    if (qrCodes.length > 0 && attendanceRecords.length > 0) {
      console.log('\n3. Checking if attendance records link to QR codes...');
      const sampleAttendance = attendanceRecords[0];
      const matchingQrCode = qrCodes.find(qr => qr.id === sampleAttendance.qr_code_id);
      
      if (matchingQrCode) {
        console.log('✓ Attendance record properly links to QR code');
        console.log('Attendance record:', sampleAttendance);
        console.log('Linked QR code:', matchingQrCode);
      } else {
        console.log('⚠ No matching QR code found for attendance record');
        console.log('Attendance record qr_code_id:', sampleAttendance.qr_code_id);
        console.log('Available QR code IDs:', qrCodes.map(qr => qr.id));
      }
    }

    // Test 4: Insert a test attendance record to verify the process
    console.log('\n4. Testing attendance record insertion...');
    if (qrCodes.length > 0) {
      // Use the first QR code for testing
      const testQrCode = qrCodes[0];
      
      // Check if a user exists to use as student
      const { data: users, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'student')
        .limit(1);
      
      if (userError || !users || users.length === 0) {
        console.log('No student users found, creating a test attendance record with demo data...');
        const testAttendance = {
          student_id: 'demo-student-test',
          time_slot_id: testQrCode.time_slot_id,
          date: new Date().toISOString().split('T')[0],
          status: 'present',
          qr_code_id: testQrCode.id,
          created_at: new Date().toISOString()
        };
        
        const { data: insertData, error: insertError } = await supabase
          .from('attendance_records')
          .insert([testAttendance])
          .select();
          
        if (insertError) {
          console.error('Error inserting test attendance:', insertError.message);
        } else {
          console.log('✓ Successfully inserted test attendance record:', insertData[0]);
        }
      } else {
        const testStudent = users[0];
        const testAttendance = {
          student_id: testStudent.id,
          time_slot_id: testQrCode.time_slot_id,
          date: new Date().toISOString().split('T')[0],
          status: 'present',
          qr_code_id: testQrCode.id,
          created_at: new Date().toISOString()
        };
        
        const { data: insertData, error: insertError } = await supabase
          .from('attendance_records')
          .insert([testAttendance])
          .select();
          
        if (insertError) {
          console.error('Error inserting test attendance:', insertError.message);
        } else {
          console.log('✓ Successfully inserted test attendance record:', insertData[0]);
        }
      }
    } else {
      console.log('No QR codes available for testing. Please generate QR codes first.');
    }

    // Test 5: Verify the relationship between tables
    console.log('\n5. Verifying table relationships...');
    const { data: fullRecords, error: joinError } = await supabase
      .from('attendance_records')
      .select(`
        id,
        student_id,
        time_slot_id,
        date,
        status,
        qr_code_id,
        created_at,
        users (id, name),
        qr_codes (
          id,
          time_slot_id,
          teacher_id,
          payload
        )
      `)
      .limit(3);
    
    if (joinError) {
      console.error('Error joining tables:', joinError.message);
    } else {
      console.log(`Successfully joined ${fullRecords.length} records with related data`);
      if (fullRecords.length > 0) {
        console.log('Sample joined record:', {
          attendance: fullRecords[0].id,
          student: fullRecords[0].users?.name,
          qr_payload: fullRecords[0].qr_codes?.payload
        });
      }
    }

    console.log('\n✓ Attendance insertion verification completed successfully!');
    
  } catch (error) {
    console.error('Unexpected error during verification:', error.message);
  }
}

// Run the test
testAttendanceInsertion();