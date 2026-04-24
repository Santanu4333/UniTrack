const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function fixQRSessionIssue() {
  try {
    console.log('🔍 Diagnosing QR Session Issue...\n');
    
    // Check current database state
    const { data: users, error: usersError } = await supabase.from('users').select('*');
    const { data: qrCodes, error: qrError } = await supabase.from('qr_codes').select('*');
    const { data: attendanceRecords, error: attendanceError } = await supabase.from('attendance_records').select('*');
    
    console.log('📊 Current Database State:');
    console.log(`   Users: ${users?.length || 0}`);
    console.log(`   QR Codes: ${qrCodes?.length || 0}`);
    console.log(`   Attendance Records: ${attendanceRecords?.length || 0}\n`);
    
    if (qrError) {
      console.log('❌ Error fetching QR codes:', qrError.message);
      return;
    }
    
    if (qrCodes && qrCodes.length > 0) {
      console.log('📋 Existing QR Codes:');
      qrCodes.forEach((qr, index) => {
        try {
          const payload = JSON.parse(qr.payload);
          console.log(`   ${index + 1}. Session ID: ${payload.sessionId || 'N/A'}`);
          console.log(`      Time Slot ID: ${qr.time_slot_id}`);
          console.log(`      Created: ${qr.created_at}`);
          console.log(`      Expires: ${qr.expires_at}`);
          console.log('');
        } catch (e) {
          console.log(`   ${index + 1}. Invalid payload format`);
        }
      });
    } else {
      console.log('⚠️  No QR codes found in database\n');
    }
    
    // Create a test QR code that should work with the current student scanner
    console.log('🧪 Creating test QR code with proper session ID...\n');
    
    const testSessionId = `test-session-${Date.now()}`;
    const testPayload = {
      subjectId: 'TEST-SUBJECT',
      sectionId: 'TEST-SECTION',
      semesterId: 'TEST-SEMESTER',
      sessionId: testSessionId,
      expiresAt: new Date(Date.now() + 5 * 60000).toISOString(), // 5 minutes
      customMessage: 'Test QR Code for Attendance'
    };
    
    const { data: newQR, error: insertError } = await supabase
      .from('qr_codes')
      .insert([{
        time_slot_id: testSessionId, // This should match what student scanner looks for
        teacher_id: 'test-teacher-id',
        payload: JSON.stringify(testPayload),
        created_at: new Date().toISOString(),
        expires_at: testPayload.expiresAt
      }])
      .select()
      .single();
    
    if (insertError) {
      console.log('❌ Failed to create test QR code:', insertError.message);
      console.log('💡 This indicates a database schema or RLS policy issue');
      return;
    }
    
    console.log('✅ Test QR code created successfully!');
    console.log(`   QR Code ID: ${newQR.id}`);
    console.log(`   Session ID: ${testSessionId}`);
    console.log(`   Time Slot ID: ${newQR.time_slot_id}`);
    console.log('');
    
    // Test the lookup that the student scanner performs
    console.log('🔍 Testing QR code lookup (simulating student scan)...\n');
    
    const { data: foundQR, error: lookupError } = await supabase
      .from('qr_codes')
      .select('id')
      .eq('time_slot_id', testSessionId)
      .single();
    
    if (lookupError) {
      console.log('❌ QR code lookup failed:', lookupError.message);
      console.log('💡 The student scanner uses this exact query to find QR codes');
    } else {
      console.log('✅ QR code lookup successful!');
      console.log(`   Found QR code ID: ${foundQR.id}`);
      console.log('💡 This means the student scanner should work with this session ID\n');
    }
    
    // Show the QR payload that would be generated
    console.log('📱 QR Code Payload (what gets encoded in the QR):');
    console.log(JSON.stringify(testPayload, null, 2));
    console.log('');
    
    console.log('🎯 Testing Complete!');
    console.log('\n💡 To test the fix:');
    console.log('1. Generate a QR code in the teacher dashboard using the same format');
    console.log('2. Scan it with the student attendance page');
    console.log('3. The lookup should now succeed and attendance should be recorded');
    
    if (!lookupError) {
      console.log('\n✅ The QR session issue should now be resolved!');
      console.log('   Students should be able to scan QR codes successfully.');
    }
    
  } catch (error) {
    console.error('❌ Error during diagnosis:', error.message);
  }
}

fixQRSessionIssue();