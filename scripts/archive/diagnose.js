// Diagnostic script to check what's wrong with the application
const fs = require('fs');
const path = require('path');

console.log('=== University Attendance System Diagnostic ===\n');

// 1. Check if required files exist
console.log('1. Checking required files...');
const requiredFiles = [
  'package.json',
  '.env.local',
  'src/app/page.tsx',
  'src/contexts/AuthContext.tsx'
];

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`   ✅ ${file} exists`);
  } else {
    console.log(`   ❌ ${file} is missing`);
  }
});

// 2. Check environment variables
console.log('\n2. Checking environment variables...');
const envPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  console.log('   .env.local content:');
  console.log(envContent);
  
  if (envContent.includes('NEXT_PUBLIC_SUPABASE_URL') && 
      envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY')) {
    console.log('   ✅ Required environment variables are present');
  } else {
    console.log('   ❌ Missing required environment variables');
  }
} else {
  console.log('   ❌ .env.local file not found');
}

// 3. Check package.json for required dependencies
console.log('\n3. Checking dependencies...');
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  const requiredDeps = ['@supabase/ssr', '@supabase/supabase-js', 'next', 'react'];
  
  requiredDeps.forEach(dep => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      console.log(`   ✅ ${dep} is installed`);
    } else {
      console.log(`   ❌ ${dep} is missing`);
    }
  });
} catch (err) {
  console.log('   ❌ Could not read package.json:', err.message);
}

console.log('\n=== Diagnostic Complete ===');
console.log('\nNext steps:');
console.log('1. If files are missing, restart the setup process');
console.log('2. If environment variables are missing, add them to .env.local');
console.log('3. If dependencies are missing, run: npm install @supabase/ssr @supabase/supabase-js');
console.log('4. Then try running: npm run dev');