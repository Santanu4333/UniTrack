// Script to test login functionality
// Run this script using: node test-login.js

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

// Test user credentials
const testUser = {
  email: 'admin@university.edu',
  password: 'AdminPass123!'
};

async function testLogin() {
  try {
    console.log('Testing login with admin credentials...');
    
    // Attempt to sign in
    const { data, error } = await supabase.auth.signInWithPassword({
      email: testUser.email,
      password: testUser.password
    });
    
    if (error) {
      console.log('❌ Login failed:', error.message);
      console.log('\nPossible reasons:');
      console.log('1. Admin user may not be created yet');
      console.log('2. Incorrect credentials');
      console.log('3. Email not confirmed');
      console.log('\nPlease follow the manual setup guide in manual-admin-setup.md');
      return;
    }
    
    console.log('✅ Login successful!');
    console.log('User ID:', data.user.id);
    console.log('Email:', data.user.email);
    
    // Try to fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();
    
    if (profileError) {
      console.log('⚠️  Could not fetch user profile:', profileError.message);
    } else {
      console.log('User Profile:');
      console.log('- Name:', profile.name);
      console.log('- Role:', profile.role);
      console.log('- Email:', profile.email);
    }
    
  } catch (err) {
    console.error('Unexpected error:', err.message);
  }
}

testLogin();