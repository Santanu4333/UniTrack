const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkDatabaseSchema() {
  try {
    console.log('🔍 Checking Database Schema...\n');
    
    // Check if we can create a proper UUID
    const crypto = await import('crypto');
    const uuid = crypto.randomUUID();
    
    console.log(`🔧 Generated UUID: ${uuid}\n`);
    
    // Get existing teacher
    const { data: users } = await supabase.from('users').select('*');
    const teacher = users.find(u => u.role === 'teacher') || users.find(u => u.role === 'admin');
    
    if (!teacher) {
      console.log('❌ No teacher or admin found.');
      return;
    }
    
    console.log(`👨‍🏫 Using teacher: ${teacher.name}`);
    
    // Create QR code with proper UUID
    const sessionId = uuid; // Use real UUID instead of string
    const payload = {
      subjectId: 'FIXED-SUBJECT',
      sectionId: 'Section A',
      semesterId: 'BCA Semester 1',
      sessionId: sessionId,
      expiresAt: new Date(Date.now() + 10 * 60000).toISOString(),
      customMessage: 'Fixed QR Code - Should Work Now!'
    };
    
    console.log(`📱 Creating QR code with UUID: ${sessionId}\n`);
    
    // Insert the QR code with proper UUID
    const { data: qrCode, error: insertError } = await supabase
      .from('qr_codes')
      .insert([{
        time_slot_id: sessionId, // This should be a UUID now
        teacher_id: teacher.id,
        payload: JSON.stringify(payload),
        created_at: new Date().toISOString(),
        expires_at: payload.expiresAt
      }])
      .select()
      .single();
    
    if (insertError) {
      console.log('❌ Still failing with UUID:', insertError.message);
      
      // Let's try a different approach - maybe the column doesn't exist or has different constraints
      console.log('\n🔄 Trying alternative approach...');
      
      // Check what columns actually exist in qr_codes table
      const { data: sampleQR, error: sampleError } = await supabase
        .from('qr_codes')
        .select('*')
        .limit(1);
      
      if (sampleError) {
        console.log('❌ Cannot query qr_codes table:', sampleError.message);
      } else {
        console.log('📋 Sample QR code structure:');
        console.log(JSON.stringify(sampleQR, null, 2));
      }
      
    } else {
      console.log('✅ Success! QR code created with UUID!');
      console.log(`   QR Code ID: ${qrCode.id}`);
      console.log(`   Time Slot ID (UUID): ${qrCode.time_slot_id}`);
      
      // Test the lookup
      console.log('\n🔍 Testing lookup...');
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
        console.log('\n🎉 THE FIX IS WORKING!');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkDatabaseSchema();