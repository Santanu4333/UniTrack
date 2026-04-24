// Create Admin User Directly with Service Role Key
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseServiceKey) {
  console.error('❌ SUPABASE_SERVICE_ROLE_KEY not found in .env.local');
  process.exit(1);
}

// Use service role key to bypass auth restrictions
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createAdminUser() {
  console.log('🔧 Creating Admin User with Service Role Key...\n');
  console.log('═══════════════════════════════════════════════════\n');

  const adminEmail = 'admin@university.edu';
  const adminPassword = 'Admin123!@#';
  const adminName = 'System Administrator';

  try {
    // Step 1: Create user in Supabase Auth using service role
    console.log('1. Creating user in Supabase Auth...');
    
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true, // Auto-confirm the user
      user_metadata: {
        name: adminName,
        role: 'admin'
      }
    });

    if (authError) {
      if (authError.message.includes('already been registered')) {
        console.log('   ⚠️  Admin user already exists in Auth');
        // Try to get existing user
        const { data: existingUsers } = await supabase.auth.admin.listUsers();
        const existingAdmin = existingUsers.users.find(u => u.email === adminEmail);
        
        if (existingAdmin) {
          authData = { user: existingAdmin };
          console.log('   ✅ Using existing admin account');
        } else {
          throw authError;
        }
      } else {
        throw authError;
      }
    }

    if (authData?.user) {
      console.log('   ✅ Auth user created/confirmed');
      console.log(`      Email: ${authData.user.email}`);
      console.log(`      ID: ${authData.user.id}`);

      // Step 2: Insert user record into public.users table
      console.log('\n2. Creating user record in database...');
      
      const { error: dbError } = await supabase
        .from('users')
        .upsert([{
          id: authData.user.id,
          email: adminEmail,
          name: adminName,
          role: 'admin',
          pending: false
        }], { onConflict: 'email' });

      if (dbError) {
        console.log(`   ⚠️  Database warning: ${dbError.message}`);
      } else {
        console.log('   ✅ User record created in database');
      }

      // Step 3: Verify login works
      console.log('\n3. Testing login...');
      const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email: adminEmail,
        password: adminPassword
      });

      if (loginError) {
        console.log(`   ⚠️  Login test failed: ${loginError.message}`);
      } else {
        console.log('   ✅ Login successful!');
        console.log('\n═══════════════════════════════════════════════════');
        console.log('✅ ADMIN USER CREATED SUCCESSFULLY!\n');
        console.log('LOGIN CREDENTIALS:');
        console.log(`   Email: ${adminEmail}`);
        console.log(`   Password: ${adminPassword}`);
        console.log('\nACCESS URL:');
        console.log('   http://10.10.7.121:3000/login\n');
        console.log('After login, you can:');
        console.log('   ✅ Access admin dashboard');
        console.log('   ✅ Create teacher accounts');
        console.log('   ✅ Manage departments, programs, courses');
        console.log('   ✅ View system metrics');
        console.log('═══════════════════════════════════════════════════\n');
      }
    }

  } catch (error) {
    console.error('\n❌ Error creating admin user:', error.message);
    console.error('\nManual alternative:');
    console.log('1. Go to: http://10.10.7.121:3000/register');
    console.log('2. Register with email: admin@university.edu');
    console.log('3. Use password: Admin123!@#\n');
  }
}

createAdminUser();
