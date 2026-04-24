// Script to create an admin user in Supabase
// Run this script using: node create-admin-user.js

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Read environment variables from .env.local file
function loadEnvVariables() {
  const envPath = path.resolve(__dirname, '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const lines = envContent.split('\n');
    
    lines.forEach(line => {
      if (line.trim() && !line.startsWith('#')) {
        const [key, value] = line.split('=');
        if (key && value) {
          process.env[key.trim()] = value.trim().replace(/["']/g, '');
        }
      }
    });
  }
}

// Load environment variables
loadEnvVariables();

// Get Supabase credentials from environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Check if we have the service role key which is needed for admin operations
if (!supabaseUrl) {
  console.error('Error: Supabase URL not found in environment variables');
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL in .env.local');
  process.exit(1);
}

if (!supabaseServiceKey) {
  console.log('⚠️  Warning: SUPABASE_SERVICE_ROLE_KEY not found in environment variables');
  console.log('This is required for programmatic admin user creation.');
  console.log('');
  console.log('To get your service role key:');
  console.log('1. Go to https://app.supabase.com/');
  console.log('2. Select your project');
  console.log('3. Go to Settings > API');
  console.log('4. Copy the service_role key');
  console.log('5. Add it to your .env.local file:');
  console.log('   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here');
  console.log('');
  console.log('Alternatively, you can set up the admin user manually:');
  console.log('- See manual-admin-setup.md for instructions');
  process.exit(1);
}

// Create Supabase client with service role key for bypassing RLS
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Admin user details
const adminUser = {
  email: 'admin@university.edu',
  password: 'AdminPass123!',
  name: 'Admin User',
  role: 'admin'
};

async function createAdminUser() {
  try {
    console.log('Creating admin user...');
    
    // Create the user in auth system
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: adminUser.email,
      password: adminUser.password,
      email_confirm: true,
      user_metadata: {
        name: adminUser.name,
        role: adminUser.role
      }
    });
    
    if (authError) {
      console.error('Error creating admin user in auth system:', authError.message);
      process.exit(1);
    }
    
    console.log('Admin user created in auth system successfully!');
    console.log('Email:', adminUser.email);
    console.log('Password:', adminUser.password);
    
    // Insert user profile into users table using service role (bypasses RLS)
    if (authData.user) {
      const { error: insertError } = await supabase.from('users').insert([
        {
          id: authData.user.id,
          email: adminUser.email,
          name: adminUser.name,
          role: adminUser.role
        }
      ]);
      
      if (insertError) {
        console.error('Error inserting user profile:', insertError.message);
        // Try updating if insert fails (user might already exist)
        const { error: updateError } = await supabase.from('users').update({
          email: adminUser.email,
          name: adminUser.name,
          role: adminUser.role
        }).eq('id', authData.user.id);
        
        if (updateError) {
          console.error('Error updating user profile:', updateError.message);
        } else {
          console.log('User profile updated successfully!');
        }
      } else {
        console.log('User profile inserted successfully!');
      }
    }
    
    console.log('\n✅ Admin user created successfully!');
    console.log('\n📝 You can now log in to the application with these credentials:');
    console.log('   Email:', adminUser.email);
    console.log('   Password:', adminUser.password);
    console.log('\n🔒 IMPORTANT: Change the default password after first login for security.');
    
  } catch (err) {
    console.error('Unexpected error:', err.message);
    process.exit(1);
  }
}

createAdminUser();