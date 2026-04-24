const fs = require('fs');
const path = require('path');

console.log('\n🔧 UPDATING YOUR .env.local FILE...\n');
console.log('═'.repeat(60));

const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvcWR0aXNjZnlpZXlpcXRsYm1tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTg5ODQwMywiZXhwIjoyMDgxNDc0NDAzfQ.c9L28M-ryiA9pBzsexF5joF_UDycmqjUqjCEBMRY4ng';

const envPath = path.join(__dirname, '.env.local');

try {
  // Read current .env.local
  let envContent = fs.readFileSync(envPath, 'utf8');
  
  console.log('📄 Current .env.local found');
  console.log(`📏 Key length: ${serviceRoleKey.length} characters`);
  console.log(`✅ Key format: JWT token (starts with eyJ...)`);
  
  // Replace the service role key
  const lines = envContent.split('\n');
  let updated = false;
  
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('SUPABASE_SERVICE_ROLE_KEY=')) {
      const oldKey = lines[i].split('=')[1];
      lines[i] = `SUPABASE_SERVICE_ROLE_KEY=${serviceRoleKey}`;
      updated = true;
      console.log(`\n🔄 Replaced old key (${oldKey.length} chars) with new key (${serviceRoleKey.length} chars)`);
      break;
    }
  }
  
  if (!updated) {
    // Add it if it doesn't exist
    lines.push(`SUPABASE_SERVICE_ROLE_KEY=${serviceRoleKey}`);
    updated = true;
    console.log('\n➕ Added SUPABASE_SERVICE_ROLE_KEY to file');
  }
  
  // Write updated content
  const newEnvContent = lines.join('\n');
  fs.writeFileSync(envPath, newEnvContent);
  
  console.log('\n' + '═'.repeat(60));
  console.log('\n✅ SUCCESS! .env.local has been updated!\n');
  console.log('📋 YOUR UPDATED .env.local FILE:');
  console.log('─'.repeat(60));
  console.log(newEnvContent);
  console.log('─'.repeat(60));
  
  console.log('\n🎯 NEXT STEPS:\n');
  console.log('1️⃣  Restart your development server:');
  console.log('   - Go to your terminal');
  console.log('   - Press Ctrl+C to stop the server');
  console.log('   - Run: npm run dev\n');
  console.log('2️⃣  Test the connection:');
  console.log('   - Run: node check-service-role-key.js\n');
  console.log('3️⃣  Try creating a teacher:');
  console.log('   - Login as admin (admin@university.edu / AdminPass123!)');
  console.log('   - Go to Admin → Manage Teachers');
  console.log('   - Click "Add New Teacher"');
  console.log('   - Fill the form and submit\n');
  console.log('🎉 You should now be able to create teachers successfully!\n');
  console.log('═'.repeat(60));
  console.log('\n✨ All done! Restart your server and test it out!\n');
  
} catch (error) {
  console.error('\n❌ ERROR updating file:', error.message);
  console.error('\n📋 Manual update instructions:');
  console.error('1. Open: c:\\Users\\lenovo\\university-attendance-system\\.env.local');
  console.error('2. Find the line: SUPABASE_SERVICE_ROLE_KEY=...');
  console.error('3. Replace with your new key');
  console.error('4. Save the file');
  console.error('5. Restart your dev server\n');
}
