/**
 * Fix Admin User Script
 * This script checks if admin exists and ensures proper setup
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ ERROR: Missing Supabase credentials');
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

async function fixAdminUser() {
  const adminEmail = 'admin@university.edu';
  const adminPassword = 'AdminPass123!';
  
  console.log('\n🔍 Checking admin user status...\n');
  
  try {
    // First, let's just check all users to see what we have
    console.log('📋 Checking all users in the system...\n');
    
    // Check users table
    const { data: usersTableData, error: usersError } = await supabaseAdmin
      .from('users')
      .select('id, email, name, role')
      .eq('role', 'admin');
    
    if (usersError) {
      console.log('⚠️  Could not query users table:', usersError.message);
    } else if (usersTableData && usersTableData.length > 0) {
      console.log('✅ Found admin in users table:');
      usersTableData.forEach(user => {
        console.log(`   - ${user.email} (${user.name})`);
      });
    } else {
      console.log('⚠️  No admin found in users table');
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('📝 ALTERNATIVE SOLUTION');
    console.log('='.repeat(60));
    console.log('\nThe admin user might exist in Supabase Auth but needs email confirmation.');
    console.log('\n🌐 MANUAL FIX (Recommended):');
    console.log('\n1. Go to: https://app.supabase.com/');
    console.log('2. Select your project');
    console.log('3. Go to Authentication → Users');
    console.log('4. Find: admin@university.edu');
    console.log('5. Click the three dots (•••) → "Confirm user"');
    console.log('6. Or delete the user and run this script again\n');
    
    console.log('🔄 OR create a NEW admin with different email:\n');
    
    // Offer to create a new admin with a different email
    const newAdminEmail = `admin.${Date.now()}@university.edu`;
    const newPassword = 'AdminPass123!';
    
    console.log('Creating new admin user...');
    console.log(`   Email:    ${newAdminEmail}`);
    console.log(`   Password: ${newPassword}\n`);
    
    const { data: newData, error: newError } = await supabaseAdmin.auth.admin.createUser({
      email: newAdminEmail,
      password: newPassword,
      email_confirm: true,
      user_metadata: {
        name: 'Admin User',
        role: 'admin'
      }
    });
    
    if (newError) {
      console.error('❌ Error creating new admin:', newError.message);
      process.exit(1);
    }
    
    const newAdminId = newData.user.id;
    console.log('✅ New admin created in Auth system');
    console.log(`   User ID: ${newAdminId}\n`);
    
    // Insert into users table
    console.log('📝 Adding to users table...');
    
    const { error: insertError } = await supabaseAdmin
      .from('users')
      .insert([{
        id: newAdminId,
        email: newAdminEmail,
        name: 'Admin User',
        role: 'admin'
      }]);
    
    if (insertError) {
      console.error('❌ Error adding to users table:', insertError.message);
      await supabaseAdmin.auth.admin.deleteUser(newAdminId);
      process.exit(1);
    }
    
    console.log('✅ Added to users table\n');
    
    console.log('='.repeat(60));
    console.log('✅ NEW ADMIN USER CREATED!');
    console.log('='.repeat(60));
    console.log('\n📋 NEW Login Credentials:');
    console.log(`   Email:    ${newAdminEmail}`);
    console.log(`   Password: ${newPassword}`);
    console.log('\n🌐 Login URL: http://localhost:3000/login');
    console.log('\n✨ You can now log in with these NEW credentials!\n');
    console.log('💡 Note: Save these credentials for future use.\n');
    
  } catch (error) {
    console.error('\n❌ Unexpected error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

fixAdminUser();
