/**
 * SIMPLE USER CREATION
 * Creates test users using regular signup (no admin privileges needed)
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

console.log('🔧 Creating Test Users via Regular Signup...\n');

async function createTestUsers() {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  
  // Test Student Registration (this should work with anon key)
  console.log('Creating TEST STUDENT account...');
  const studentResult = await supabase.auth.signUp({
    email: 'student@university.edu',
    password: 'StudentPass123!',
    options: {
      data: {
        name: 'Test Student',
       role: 'student'
      }
    }
  });

  if (studentResult.error) {
    if (studentResult.error.message.includes('already')) {
     console.log('✅ Student user already exists!\n');
    } else {
     console.log('❌ Error:', studentResult.error.message, '\n');
    }
  } else {
   console.log('✅ Student created! Check email for confirmation.\n');
    
    // Insert into users table
    if (studentResult.data.user) {
     const { error: insertError } = await supabase.from('users').insert([{
        id: studentResult.data.user.id,
        email: 'student@university.edu',
        name: 'Test Student',
       role: 'student',
        student_id: 'STU001',
        semester: '1',
        section: 'A'
      }]);
      
      if (insertError) {
       console.log('⚠️  Could not insert into users table:', insertError.message);
      } else {
       console.log('✅ Student profile saved to database!\n');
      }
    }
  }

  console.log('\n═══════════════════════════════════════');
  console.log('📝 NEXT STEPS:');
  console.log('═══════════════════════════════════════');
  console.log('1. Go to http://localhost:3000');
  console.log('2. Click "Login" or "Student Register"');
  console.log('3. Try logging in with:');
  console.log('   Email: student@university.edu');
  console.log('   Password: StudentPass123!');
  console.log('\n4. If it asks for email confirmation:');
  console.log('   - Check your Supabase dashboard');
  console.log('   - Or disable email confirmation in Supabase');
  console.log('\nFor ADMIN/TEACHER accounts:');
  console.log('- Use the Admin Dashboard → Manage Users');
  console.log('- OR add your Service Role Key to .env.local');
  console.log('═══════════════════════════════════════\n');
}

createTestUsers();
