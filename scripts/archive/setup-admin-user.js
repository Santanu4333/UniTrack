// Script to set up an admin user in Supabase
// Run this script using: node setup-admin-user.js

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
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Error: Supabase URL and/or Anon Key not found in environment variables');
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local');
  process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Admin user details
const adminUser = {
  email: 'admin@university.edu',
  password: 'AdminPass123!',
  name: 'Admin User'
};

async function setupAdminUser() {
  try {
    console.log('Setting up admin user...');
    
    // Check if admin user already exists
    const { data: existingUsers, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', adminUser.email)
      .eq('role', 'admin');
    
    if (fetchError) {
      console.error('Error checking for existing admin user:', fetchError.message);
      process.exit(1);
    }
    
    if (existingUsers && existingUsers.length > 0) {
      console.log('Admin user already exists!');
      console.log('Email:', adminUser.email);
      return;
    }
    
    // Sign up the admin user
    const { data, error } = await supabase.auth.signUp({
      email: adminUser.email,
      password: adminUser.password,
      options: {
        data: {
          name: adminUser.name
        },
        emailRedirectTo: 'http://10.10.7.121:3000'
      }
    });
    
    if (error) {
      console.error('Error creating admin user:', error.message);
      process.exit(1);
    }
    
    console.log('Admin user created successfully!');
    console.log('Email:', adminUser.email);
    console.log('Password:', adminUser.password);
    
    // Wait a moment for the auth user to be fully created
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Manually update the user's role in the users table
    if (data.user) {
      // Try to insert the user profile
      const { error: insertError } = await supabase.from('users').insert([
        {
          id: data.user.id,
          email: adminUser.email,
          name: adminUser.name,
          role: 'admin'
        }
      ]);
      
      if (insertError) {
        console.error('Note: You may need to manually set the user role in the database');
        console.error('Error inserting user profile:', insertError.message);
      } else {
        console.log('User profile inserted successfully!');
      }
    }
    
    console.log('\nAdmin user setup complete! Please note:');
    console.log('1. You may need to confirm the email address by checking the inbox for the confirmation email');
    console.log('2. If you cannot log in, you may need to manually update the user role in the database');
    console.log('3. For production, please change the default password after first login');
    console.log('\nCredentials:');
    console.log('Email:', adminUser.email);
    console.log('Password:', adminUser.password);
    
  } catch (err) {
    console.error('Unexpected error:', err.message);
    process.exit(1);
  }
}

setupAdminUser();