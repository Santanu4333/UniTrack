// Simple database test to verify the fixes
import { supabase } from './src/lib/supabaseClient';

async function testDatabaseFix() {
  console.log('🧪 Testing database fixes...\n');
  
  try {
    // Test 1: Insert test attendance record
    console.log('1. Testing attendance_records insertion...');
    const testAttendance = {
      student_id: 'test-student-123',
      time_slot_id: 'test-session-456',
      date: new Date().toISOString().split('T')[0],
      status: 'present',
      qr_code_id: 'test-qr-789',
      created_at: new Date().toISOString()
    };
    
    const { data: attendanceData, error: attendanceError } = await supabase
      .from('attendance_records')
      .insert([testAttendance]);
    
    if (attendanceError) {
      console.log('❌ Attendance insertion failed:', attendanceError.message);
    } else {
      console.log('✅ Attendance insertion successful');
    }
    
    // Test 2: Insert test QR code
    console.log('\n2. Testing qr_codes insertion...');
    const testQR = {
      time_slot_id: 'test-session-456',
      teacher_id: 'test-teacher-123',
      payload: JSON.stringify({
        subjectId: 'test-subject',
        sectionId: 'test-section',
        sessionId: 'test-session-456',
        expiresAt: new Date(Date.now() + 3600000).toISOString()
      }),
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 3600000).toISOString()
    };
    
    const { data: qrData, error: qrError } = await supabase
      .from('qr_codes')
      .insert([testQR]);
    
    if (qrError) {
      console.log('❌ QR code insertion failed:', qrError.message);
    } else {
      console.log('✅ QR code insertion successful');
    }
    
    console.log('\n🎉 Database tests completed!');
    
  } catch (err) {
    console.error('Unexpected error:', err.message);
  }
}

// Run the test
testDatabaseFix();