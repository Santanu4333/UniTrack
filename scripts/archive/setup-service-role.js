#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log(`
==========================================
Supabase Service Role Key Setup
==========================================

This script will help you set up the service role key for full user management.

STEPS:
1. Get your Service Role Key from Supabase Dashboard
2. Add it to your .env.local file
3. Test the setup

`);

// Check if .env.local exists
const envPath = path.join(__dirname, '.env.local');
let envContent = '';

if (fs.existsSync(envPath)) {
  envContent = fs.readFileSync(envPath, 'utf8');
  console.log('✅ Found existing .env.local file');
} else {
  console.log('⚠️  No .env.local file found. Creating one...');
  envContent = '';
}

// Check for existing service role key
const hasServiceRoleKey = envContent.includes('SUPABASE_SERVICE_ROLE_KEY=');

if (hasServiceRoleKey) {
  console.log('✅ Service Role Key already configured!');
  console.log('\nTesting the setup...\n');
  
  // Test the setup
  require('dotenv').config({ path: envPath });
  
  const { createClient } = require('@supabase/supabase-js');
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !serviceRoleKey) {
    console.log('❌ Missing required environment variables');
    process.exit(1);
  }
  
  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
  
  // Test creating a dummy user
  console.log('Testing admin client...');
  supabaseAdmin.auth.admin.createUser({
    email: 'test@example.com',
    password: 'TestPass123!',
    email_confirm: true
  }).then(response => {
    if (response.error) {
      if (response.error.message.includes('already exists')) {
        console.log('✅ Admin client working! (User already exists - this is fine)');
      } else {
        console.log('❌ Admin client test failed:', response.error.message);
      }
    } else {
      console.log('✅ Admin client working perfectly!');
      // Clean up test user
      supabaseAdmin.auth.admin.deleteUser(response.data.user.id);
    }
  }).catch(err => {
    console.log('❌ Admin client test failed:', err.message);
  });
  
} else {
  console.log(`
📋 INSTRUCTIONS TO GET SERVICE ROLE KEY:

1. Go to https://app.supabase.com/
2. Log in to your account
3. Select your project
4. Click "Settings" (gear icon) in left sidebar
5. Click "API" 
6. Under "Project API keys", copy the "service_role" key
7. Add it to your .env.local file like this:

   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

8. Save the file and restart your development server

⚠️  SECURITY WARNING:
- Never commit the service role key to version control
- Never expose it in client-side code
- Keep it as secret as your password

`);
  
  // Ask user if they want to add the key now
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('Do you have your service role key ready? (y/n): ', (answer) => {
    if (answer.toLowerCase() === 'y') {
      rl.question('Please paste your service role key: ', (key) => {
        if (key && key.startsWith('ey')) {
          // Add to .env.local
          const newEnvContent = envContent.trim() + `\nSUPABASE_SERVICE_ROLE_KEY=${key.trim()}\n`;
          fs.writeFileSync(envPath, newEnvContent);
          console.log('\n✅ Service role key added to .env.local!');
          console.log('🔄 Please restart your development server to apply changes.');
        } else {
          console.log('❌ Invalid key format. Key should start with "ey"');
        }
        rl.close();
      });
    } else {
      console.log('\nPlease follow the instructions above to get your service role key.');
      rl.close();
    }
  });
}