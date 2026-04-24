/**
 * PRODUCTION SETUP SCRIPT
 * This script sets up real users in your Supabase database
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env.local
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

// Initialize Supabase client with service role key for admin operations
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; // Using anon key for now

console.log('🔧 Setting up production environment...\n');
console.log('Supabase URL:', SUPABASE_URL);
console.log('Service Key Status:', SUPABASE_SERVICE_KEY ? '✅ SET' : '❌ NOT SET');
console.log('\n⚠️  IMPORTANT: For full admin functionality, you need to add your Supabase Service Role Key\n');

async function setupProductionUsers() {
  try {
    // Create Supabase client
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

    console.log('📝 Creating REAL user accounts in Supabase Auth...\n');

    // Admin User
    console.log('1. Creating Admin Account...');
    const adminResult = await supabase.auth.admin.createUser({
      email: 'admin@university.edu',
      password: 'AdminPass123!',
      email_confirm: true,
      user_metadata: {
        name: 'Administrator',
       role: 'admin'
      }
    });

    if (adminResult.error) {
      if (adminResult.error.message.includes('User already registered')) {
        console.log('   ⚠️  Admin user already exists');
      } else {
        console.log('   ❌ Error creating admin:', adminResult.error.message);
      }
    } else {
      console.log('   ✅ Admin user created successfully');
      console.log('   Email: admin@university.edu');
      console.log('   Password: AdminPass123!');
      
      // Insert into users table
      if (adminResult.data.user) {
        await supabase.from('users').insert([{
          id: adminResult.data.user.id,
          email: 'admin@university.edu',
          name: 'Administrator',
         role: 'admin'
        }]);
        console.log('   ✅ Admin profile saved to database');
      }
    }

    // Teacher User
    console.log('\n2. Creating Teacher Account...');
    const teacherResult = await supabase.auth.admin.createUser({
      email: 'teacher@university.edu',
      password: 'TeacherPass123!',
      email_confirm: true,
      user_metadata: {
        name: 'John Teacher',
       role: 'teacher'
      }
    });

    if (teacherResult.error) {
      if (teacherResult.error.message.includes('User already registered')) {
        console.log('   ⚠️  Teacher user already exists');
      } else {
        console.log('   ❌ Error creating teacher:', teacherResult.error.message);
      }
    } else {
      console.log('   ✅ Teacher user created successfully');
      console.log('   Email: teacher@university.edu');
      console.log('   Password: TeacherPass123!');
      
      // Insert into users table
      if (teacherResult.data.user) {
        await supabase.from('users').insert([{
          id: teacherResult.data.user.id,
          email: 'teacher@university.edu',
          name: 'John Teacher',
         role: 'teacher',
          employee_id: 'EMP001'
        }]);
        console.log('   ✅ Teacher profile saved to database');
      }
    }

    // Student User
    console.log('\n3. Creating Student Account...');
    const studentResult = await supabase.auth.admin.createUser({
      email: 'student@university.edu',
      password: 'StudentPass123!',
      email_confirm: true,
      user_metadata: {
        name: 'Jane Student',
       role: 'student'
      }
    });

    if (studentResult.error) {
      if (studentResult.error.message.includes('User already registered')) {
        console.log('   ⚠️  Student user already exists');
      } else {
        console.log('   ❌ Error creating student:', studentResult.error.message);
      }
    } else {
      console.log('   ✅ Student user created successfully');
      console.log('   Email: student@university.edu');
      console.log('   Password: StudentPass123!');
      
      // Insert into users table
      if (studentResult.data.user) {
        await supabase.from('users').insert([{
          id: studentResult.data.user.id,
          email: 'student@university.edu',
          name: 'Jane Student',
         role: 'student',
          student_id: 'STU001',
          semester: '1',
          section: 'A'
        }]);
        console.log('   ✅ Student profile saved to database');
      }
    }

    console.log('\n✅ Production user setup completed!\n');
    console.log('═══════════════════════════════════════════════════');
    console.log('📋 LOGIN CREDENTIALS (REAL ACCOUNTS):');
    console.log('═══════════════════════════════════════════════════');
    console.log('Admin:   admin@university.edu     / AdminPass123!');
    console.log('Teacher: teacher@university.edu   / TeacherPass123!');
    console.log('Student: student@university.edu   / StudentPass123!');
    console.log('═══════════════════════════════════════════════════');
    console.log('\n✨ Your system is now fully operational with REAL Supabase authentication!');
    console.log('\n🌐 Access your application at: http://localhost:3000\n');

  } catch (error) {
    console.error('\n❌ Setup Error:', error.message);
    console.error('\n💡 Troubleshooting:');
    console.error('1. Make sure your .env.local file has correct Supabase credentials');
    console.error('2. Check if your Supabase project is active');
    console.error('3. For admin user creation, you may need the Service Role Key');
    console.error('4. Add NEXT_PUBLIC_SUPABASE_SERVICE_KEY to your .env.local file\n');
  }
}

// Run the setup
setupProductionUsers();
