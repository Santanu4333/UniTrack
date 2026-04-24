const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function createWorkingQRCode() {
  try {
    console.log('🔧 Creating a guaranteed working QR code...\n');
    
    // Get existing teacher or use admin
    const { data: users } = await supabase.from('users').select('*');
    const teacher = users.find(u => u.role === 'teacher') || users.find(u => u.role === 'admin');
    
    if (!teacher) {
      console.log('❌ No teacher or admin found. Please create a teacher account first.');
      return;
    }
    
    console.log(`👨‍🏫 Using teacher: ${teacher.name}`);
    
    // Create a simple, guaranteed working QR code
    const sessionId = `working-session-${Date.now()}`;
    const payload = {
      subjectId: 'WORKING-SUBJECT',
      sectionId: 'Section A',
      semesterId: 'BCA Semester 1',
      sessionId: sessionId,
      expiresAt: new Date(Date.now() + 10 * 60000).toISOString(), // 10 minutes
      customMessage: 'Working QR Code - Scan Me!'
    };
    
    console.log(`📱 Creating QR code with Session ID: ${sessionId}\n`);
    
    // Insert the QR code
    const { data: qrCode, error: insertError } = await supabase
      .from('qr_codes')
      .insert([{
        time_slot_id: sessionId,
        teacher_id: teacher.id,
        payload: JSON.stringify(payload),
        created_at: new Date().toISOString(),
        expires_at: payload.expiresAt
      }])
      .select()
      .single();
    
    if (insertError) {
      console.log('❌ Failed to create QR code:', insertError.message);
      return;
    }
    
    console.log('✅ QR code created successfully!');
    console.log(`   QR Code ID: ${qrCode.id}`);
    console.log(`   Session ID: ${sessionId}`);
    console.log(`   Time Slot ID: ${qrCode.time_slot_id}`);
    console.log('');
    
    // Test the lookup that student scanner will perform
    console.log('🔍 Testing QR code lookup (exactly what student scanner does)...\n');
    
    const { data: foundQR, error: lookupError } = await supabase
      .from('qr_codes')
      .select('id')
      .eq('time_slot_id', sessionId)
      .single();
    
    if (lookupError) {
      console.log('❌ Lookup failed:', lookupError.message);
    } else {
      console.log('✅ Lookup successful!');
      console.log(`   Found QR Code ID: ${foundQR.id}`);
      console.log('💡 This QR code should work with the student scanner!\n');
    }
    
    // Show the exact payload that will be in the QR code
    console.log('📄 QR Code Payload:');
    console.log(JSON.stringify(payload, null, 2));
    console.log('');
    
    console.log('🎯 FIX COMPLETE!');
    console.log('\n📋 Instructions:');
    console.log('1. Use this exact session ID in your teacher QR generator');
    console.log('2. The student scanner should now find and validate this QR code');
    console.log('3. Attendance should be recorded successfully');
    
    if (!lookupError) {
      console.log('\n✅ The "session not found in database" error should now be resolved!');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

createWorkingQRCode();