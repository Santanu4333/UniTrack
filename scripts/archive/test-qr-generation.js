const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './.env.local' });

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables in .env.local');
  process.exit(1);
}

console.log('🔍 Testing QR Code Generation Process...\n');

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testQRGeneration() {
  try {
    console.log('🌐 Connecting to Supabase...\n');
    
    // Check current QR codes count
    const { count: initialCount, error: initialError } = await supabase
      .from('qr_codes')
      .select('*', { count: 'exact', head: true });
    
    if (initialError) {
      console.log('❌ Error getting initial QR code count:', initialError.message);
      return;
    }
    
    console.log(`📊 Initial QR code count: ${initialCount}\n`);
    
    // Try to manually insert a test QR code (simulating teacher action)
    const testSessionId = `session-${Date.now()}`;
    const testTeacherId = 'test-teacher-id'; // This would normally come from authenticated user
    
    const testPayload = {
      subjectId: 'TEST-SUBJECT',
      sectionId: 'TEST-SECTION',
      semesterId: 'TEST-SEMESTER',
      sessionId: testSessionId,
      expiresAt: new Date(Date.now() + 5 * 60000).toISOString(), // 5 minutes from now
      customMessage: 'Test QR Code'
    };
    
    console.log('📝 Attempting to insert test QR code...');
    console.log(`   Session ID: ${testSessionId}`);
    
    const { data, error } = await supabase
      .from('qr_codes')
      .insert([{
        time_slot_id: testSessionId,
        teacher_id: testTeacherId,
        payload: JSON.stringify(testPayload),
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 5 * 60000).toISOString()
      }])
      .select();
    
    if (error) {
      console.log('❌ Error inserting test QR code:', error.message);
      console.log('💡 This could be due to:');
      console.log('   - RLS policies blocking inserts');
      console.log('   - Missing required fields');
      console.log('   - Authentication issues');
      return;
    }
    
    console.log('✅ Test QR code inserted successfully!\n');
    console.log('📋 Test QR code data:', JSON.stringify(data[0], null, 2));
    
    // Check new count
    const { count: newCount, error: newError } = await supabase
      .from('qr_codes')
      .select('*', { count: 'exact', head: true });
    
    if (newError) {
      console.log('❌ Error getting new QR code count:', newError.message);
      return;
    }
    
    console.log(`\n📊 New QR code count: ${newCount}`);
    console.log(`📈 Count increased by: ${newCount - initialCount}\n`);
    
    // Test lookup (simulating student scan)
    console.log('🔍 Testing QR code lookup (simulating student scan)...');
    
    const { data: foundQR, error: lookupError } = await supabase
      .from('qr_codes')
      .select('id')
      .eq('time_slot_id', testSessionId)
      .single();
    
    if (lookupError) {
      console.log('❌ Error looking up QR code:', lookupError.message);
    } else {
      console.log('✅ QR code lookup successful!');
      console.log(`   Found QR code ID: ${foundQR.id}`);
    }
    
    console.log('\n🎯 QR Code Generation Test Complete!');
    console.log('\n💡 If manual insertion works but teacher generation fails:');
    console.log('   - Check if the teacher is properly authenticated');
    console.log('   - Verify teacher dashboard has correct permissions');
    console.log('   - Check browser console for JavaScript errors during generation');
    
  } catch (error) {
    console.error('❌ Unexpected error during testing:', error.message);
  }
}

// Run the test
testQRGeneration();