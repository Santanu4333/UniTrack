/**
 * Check and Create Admin User Script
 * This script verifies if admin user exists and creates one if needed
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ ERROR: Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

async function checkAndCreateAdmin() {
  const adminEmail = 'admin@university.edu';
  const adminPassword = 'AdminPass123!';
  
  console.log('\n🔍 Checking for admin user...\n');
  
  try {
    // Try to sign in with admin credentials
    const { data: signInData, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
      email: adminEmail,
      password: adminPassword
    });
    
    if (signInError) {
      console.log('⚠️  Admin user does not exist or credentials are incorrect');
      console.log(`   Error: ${signInError.message}\n`);
      
      // Create the admin user
      console.log('📝 Creating admin user...\n');
      
      const { data: createData, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
        user_metadata: {
          name: 'Admin User',
          role: 'admin'
        }
      });
      
      if (createError) {
        console.error('❌ Error creating admin user:', createError.message);
        process.exit(1);
      }
      
      const adminId = createData.user.id;
      console.log('✅ Admin user created in Auth system');
      console.log(`   User ID: ${adminId}`);
      console.log(`   Email: ${adminEmail}`);
      
      // Insert into users table
      console.log('\n📝 Adding admin to users table...');
      
      const { error: insertError } = await supabaseAdmin
        .from('users')
        .insert([{
          id: adminId,
          email: adminEmail,
          name: 'Admin User',
          role: 'admin'
        }]);
      
      if (insertError) {
        console.error('❌ Error adding to users table:', insertError.message);
        // Try to clean up the auth user
        await supabaseAdmin.auth.admin.deleteUser(adminId);
        process.exit(1);
      }
      
      console.log('✅ Admin added to users table');
      
    } else {
      // Admin user exists
      const userId = signInData.user.id;
      console.log('✅ Admin user already exists!');
      console.log(`   User ID: ${userId}`);
      console.log(`   Email: ${adminEmail}`);
      console.log(`   Name: ${signInData.user.user_metadata?.name || 'N/A'}`);
      
      // Verify user exists in users table
      console.log('\n🔍 Verifying user profile in database...');
      
      const { data: userData, error: userError } = await supabaseAdmin
        .from('users')
        .select('id, email, name, role')
        .eq('id', userId)
        .single();
      
      if (userError || !userData) {
        console.log('⚠️  User exists in Auth but not in users table. Adding now...');
        
        const { error: insertError } = await supabaseAdmin
          .from('users')
          .insert([{
            id: userId,
            email: adminEmail,
            name: signInData.user.user_metadata?.name || 'Admin User',
            role: 'admin'
          }]);
        
        if (insertError) {
          console.error('❌ Error adding to users table:', insertError.message);
        } else {
          console.log('✅ Added to users table successfully');
        }
      } else {
        console.log('✅ User profile verified in users table');
        console.log(`   Name: ${userData.name}`);
        console.log(`   Role: ${userData.role}`);
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ ADMIN USER READY!');
    console.log('='.repeat(60));
    console.log('\n📋 Login Credentials:');
    console.log(`   Email:    ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    console.log('\n🌐 Login URL: http://localhost:3000/login');
    console.log('\n✨ You can now log in as admin!\n');
    
  } catch (error) {
    console.error('\n❌ Unexpected error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

checkAndCreateAdmin();
