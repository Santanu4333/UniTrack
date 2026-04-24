/**
 * QUICK CONNECTION TEST
 * Tests if your Supabase connection works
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

console.log('🔍 Testing Supabase Connection...\n');
console.log('URL:', SUPABASE_URL);
console.log('Anon Key Status:', SUPABASE_ANON_KEY ? '✅ Present' : '❌ Missing');
console.log('\n');

async function testConnection() {
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    
    // Test 1: Simple REST API call
    console.log('Test 1: Checking basic connectivity...');
    const response = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    });
    
    if (response.ok) {
      console.log('✅ SUCCESS! Your Supabase project is accessible!\n');
      console.log('Status:', response.status);
      console.log('Your Supabase project is LIVE and ready!\n');
      
      // Test 2: Try to query users table
      console.log('Test 2: Checking database tables...');
      const { data, error } = await supabase.from('users').select('count');
      
      if (error) {
        console.log('⚠️  Database query failed:', error.message);
        console.log('\n💡 You need to run the database schema setup first!');
        console.log('Run: node setup-database.js\n');
      } else {
        console.log('✅ Database tables exist!\n');
      }
      
    } else {
      console.log('❌ FAILED! Cannot connect to Supabase project.\n');
      console.log('HTTP Status:', response.status);
      console.log('\n🔧 SOLUTION NEEDED:');
      console.log('1. Your Supabase URL is incorrect OR project doesn\'t exist');
      console.log('2. Go to https://supabase.com/dashboard');
      console.log('3. Create a NEW project or find your existing one');
      console.log('4. Get the correct URL from Settings → API');
      console.log('5. Update .env.local with the REAL URL\n');
    }
    
  } catch (error) {
    console.log('❌ CRITICAL ERROR: Cannot reach Supabase!\n');
    console.log('Error:', error.message);
    console.log('\n🔧 THIS MEANS:');
    console.log('1. The Supabase project URL is wrong, OR');
    console.log('2. The project was deleted, OR');
    console.log('3. Network/firewall blocking connection\n');
    
    console.log('✅ HOW TO FIX:');
    console.log('1. Visit https://supabase.com/dashboard');
    console.log('2. Click "New Project"');
    console.log('3. Wait for it to be created (~2 min)');
    console.log('4. Copy your NEW project URL');
    console.log('5. Replace the URL in your .env.local file');
    console.log('6. Run this test again\n');
  }
}

testConnection();
