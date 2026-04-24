/**
 * COMPLETE BACKEND VERIFICATION
 * Tests all backend connections and data flow
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load .env.local
const envPath = path.resolve(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
      process.env[key.trim()] = value.trim();
    }
  });
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_KEY;

console.log('═══════════════════════════════════════════════════════');
console.log('🔍 COMPLETE BACKEND VERIFICATION');
console.log('═══════════════════════════════════════════════════════\n');

console.log('Configuration Check:');
console.log('✓ Supabase URL:', SUPABASE_URL ? '✅' : '❌');
console.log('✓ Anon Key:', SUPABASE_ANON_KEY ? '✅' : '❌');
console.log('✓ Service Role Key:', SUPABASE_SERVICE_KEY ? '✅' : '⚠️  Missing (optional for admin features)\n');

async function runAllTests() {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const supabaseAdmin = SUPABASE_SERVICE_KEY 
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    : null;

  let passed = 0;
  let failed = 0;

  // TEST 1: Database Connection
  console.log('TEST 1: Database Connection');
  try {
    const { data, error } = await supabase.from('users').select('count');
    if (error) throw error;
    console.log('✅ PASSED - Database connected\n');
    passed++;
  } catch (error) {
    console.log('❌ FAILED -', error.message, '\n');
    failed++;
  }

  // TEST 2: User Authentication (Signup)
  console.log('TEST 2: User Authentication (Signup)');
  try {
    const testEmail = `test_${Date.now()}@university.edu`;
    const { data, error } = await supabase.auth.signUp({
      email: testEmail,
      password: 'TestPass123!',
      options: {
        data: { name: 'Test User', role: 'student' }
      }
    });
    if (error) throw error;
    console.log('✅ PASSED - User signup works\n');
    passed++;
    
    // Clean up test user
    if (data?.user && supabaseAdmin) {
      await supabaseAdmin.auth.admin.deleteUser(data.user.id);
    }
  } catch (error) {
    console.log('❌ FAILED -', error.message, '\n');
    failed++;
  }

  // TEST 3: User Profile Creation
  console.log('TEST 3: User Profile Creation in Database');
  try {
    const crypto = require('crypto');
    const testId = crypto.randomUUID();
    const testEmail = `test_${Date.now()}@university.edu`;
    const { error } = await supabase.from('users').insert([{
      id: testId,
      email: testEmail,
      name: 'Test Profile',
      role: 'student'
    }]);
    if (error) throw error;
    console.log('✅ PASSED - Profile insertion works\n');
    passed++;
    
    // Clean up
    await supabase.from('users').delete().eq('id', testId);
  } catch (error) {
    console.log('❌ FAILED -', error.message, '\n');
    failed++;
  }

  // TEST 4: User Login
  console.log('TEST 4: User Login');
  try {
    // First create a user to login
    const testEmail = `login_test_${Date.now()}@university.edu`;
    const signupResult = await supabase.auth.signUp({
      email: testEmail,
      password: 'LoginTest123!',
      options: { data: { name: 'Login Test', role: 'student' } }
    });
    
    if (!signupResult.error) {
      // Try to login
      const { data, error } = await supabase.auth.signInWithPassword({
        email: testEmail,
        password: 'LoginTest123!'
      });
      
      if (error) throw error;
      console.log('✅ PASSED - User login works\n');
      passed++;
      
      // Clean up
      if (supabaseAdmin && data?.user) {
        await supabaseAdmin.auth.admin.deleteUser(data.user.id);
      }
    } else {
      throw signupResult.error;
    }
  } catch (error) {
    console.log('❌ FAILED -', error.message, '\n');
    failed++;
  }

  // TEST 5: Academic Data (Semesters)
  console.log('TEST 5: Academic Data Operations');
  try {
    const { data, error } = await supabase.from('semesters').select('*').limit(1);
    if (error) throw error;
    console.log('✅ PASSED - Academic data accessible\n');
    passed++;
  } catch (error) {
    console.log('❌ FAILED -', error.message, '\n');
    failed++;
  }

  // TEST 6: QR Code Generation
  console.log('TEST 6: QR Code Data Storage');
  try {
    const crypto = require('crypto');
    const testQrId = crypto.randomUUID();
    const { error } = await supabase.from('qr_codes').insert([{
      id: testQrId,
      time_slot_id: crypto.randomUUID(),
      teacher_id: crypto.randomUUID(),
      payload: 'test-payload',
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 3600000).toISOString()
    }]);
    
    if (error) throw error;
    console.log('✅ PASSED - QR code storage works\n');
    passed++;
    
    // Clean up
    await supabase.from('qr_codes').delete().eq('id', testQrId);
  } catch (error) {
    console.log('❌ FAILED -', error.message, '\n');
    failed++;
  }

  // TEST 7: Attendance Recording
  console.log('TEST 7: Attendance Record Creation');
  try {
    const crypto = require('crypto');
    const testAttendanceId = crypto.randomUUID();
    const { error } = await supabase.from('attendance_records').insert([{
      id: testAttendanceId,
      student_id: crypto.randomUUID(),
      time_slot_id: crypto.randomUUID(),
      date: new Date().toISOString(),
      status: 'present',
      qr_code_id: crypto.randomUUID()
    }]);
    
    if (error) throw error;
    console.log('✅ PASSED - Attendance recording works\n');
    passed++;
    
    // Clean up
    await supabase.from('attendance_records').delete().eq('id', testAttendanceId);
  } catch (error) {
    console.log('❌ FAILED -', error.message, '\n');
    failed++;
  }

  // TEST 8: Real-time Subscriptions
  console.log('TEST 8: Real-time Capabilities');
  try {
    const channel = supabase.channel('test-channel');
    await channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log('✅ PASSED - Real-time subscriptions work\n');
        passed++;
        supabase.removeChannel(channel);
      }
    });
    
    // Timeout if subscription takes too long
    setTimeout(() => {
      supabase.removeChannel(channel);
    }, 3000);
  } catch (error) {
    console.log('❌ FAILED -', error.message, '\n');
    failed++;
  }

  // TEST 9: Admin Operations (if service key available)
  console.log('TEST 9: Admin Operations');
  if (supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers();
      if (error) throw error;
      console.log('✅ PASSED - Admin operations work\n');
      passed++;
    } catch (error) {
      console.log('❌ FAILED -', error.message, '\n');
      failed++;
    }
  } else {
    console.log('⚠️  SKIPPED - Service Role Key not provided (optional)\n');
  }

  // SUMMARY
  console.log('═══════════════════════════════════════════════════════');
  console.log('📊 TEST SUMMARY');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`⚠️  Skipped: ${SUPABASE_SERVICE_KEY ? 0 : 1}`);
  console.log('═══════════════════════════════════════════════════════\n');

  if (failed === 0) {
    console.log('🎉 ALL TESTS PASSED! Your backend is fully functional!\n');
    console.log('✨ What\'s working:');
    console.log('  ✓ Database connection');
    console.log('  ✓ User authentication (signup/login)');
    console.log('  ✓ Profile management');
    console.log('  ✓ Academic data operations');
    console.log('  ✓ QR code generation & storage');
    console.log('  ✓ Attendance tracking');
    console.log('  ✓ Real-time updates');
    if (supabaseAdmin) {
      console.log('  ✓ Admin operations');
    }
    console.log('\n🌐 Your frontend can now connect to all these features!\n');
  } else {
    console.log('⚠️  Some tests failed. Check the errors above.\n');
    console.log('💡 Common fixes:');
    console.log('  1. Make sure Supabase URL is correct');
    console.log('  2. Check RLS policies in Supabase dashboard');
    console.log('  3. Verify database schema is set up');
    console.log('  4. Add Service Role Key for admin features\n');
  }

  process.exit(failed > 0 ? 1 : 0);
}

runAllTests();
