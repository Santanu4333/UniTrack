const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
  console.log('\n🎓 SUPABASE SERVICE ROLE KEY - INTERACTIVE SETUP HELPER\n');
  console.log('═'.repeat(70));
  
  console.log('\n❌ PROBLEM: You cannot add teachers because your service role key is wrong!\n');
  
  console.log('📋 WHAT YOU NEED TO DO:\n');
  
  console.log('Step 1: Open Your Browser');
  console.log('   🌐 Go to: https://app.supabase.com');
  console.log('   👉 Login to your Supabase account\n');
  
  console.log('Step 2: Select Your Project');
  console.log('   📁 Find and click on project: zoqdtiscfyieyiqtlbmm\n');
  
  console.log('Step 3: Go to API Settings');
  console.log('   ⚙️  Click Settings (gear icon) in the left sidebar');
  console.log('   🔑 Click "API" in the settings menu\n');
  
  console.log('Step 4: Find the Service Role Key');
  console.log('   📍 Scroll to "Project API keys" section');
  console.log('   🔑 Find the key labeled: service_role (secret)');
  console.log('   👁️  Click "Reveal" to show it');
  console.log('   📋 Click "Copy" to copy it\n');
  
  console.log('Step 5: Paste It Here');
  console.log('   ⚠️  The key should be LONG (150+ characters)');
  console.log('   ✅ It should start with: eyJhbGciOi\n');
  
  console.log('═'.repeat(70));
  
  const answer = await question('\n❓ Have you copied the service_role key from Supabase? (yes/no): ');
  
  if (answer.toLowerCase() === 'yes' || answer.toLowerCase() === 'y') {
    const serviceRoleKey = await question('\n📝 Paste your service role key here: ');
    
    // Validate the key
    console.log('\n🔍 Validating your key...\n');
    
    if (!serviceRoleKey || serviceRoleKey.trim() === '') {
      console.log('❌ ERROR: You didn\'t paste anything!');
      console.log('   Please get the key from Supabase and try again.\n');
      rl.close();
      return;
    }
    
    if (serviceRoleKey.startsWith('sb_secret_')) {
      console.log('❌ WRONG KEY TYPE!');
      console.log('   You pasted a DATABASE PASSWORD, not a SERVICE ROLE KEY!\n');
      console.log('   🔴 Database passwords start with: sb_secret_');
      console.log('   🟢 Service role keys start with: eyJhbGciOi\n');
      console.log('   📋 Go back to Supabase:');
      console.log('      Settings ⚙️ → API → Project API keys → service_role (not database password!)\n');
      rl.close();
      return;
    }
    
    if (serviceRoleKey.startsWith('eyJ')) {
      console.log('✅ GREAT! Your key looks correct!\n');
      console.log('📊 Key Analysis:');
      console.log(`   Length: ${serviceRoleKey.length} characters`);
      console.log(`   Format: JWT token ✅`);
      console.log(`   Starts with: ${serviceRoleKey.substring(0, 20)}...\n`);
      
      // Read current .env.local
      const envPath = path.join(__dirname, '.env.local');
      
      if (!fs.existsSync(envPath)) {
        console.log('❌ .env.local file not found!');
        rl.close();
        return;
      }
      
      let envContent = fs.readFileSync(envPath, 'utf8');
      
      // Replace the service role key
      const lines = envContent.split('\n');
      let updated = false;
      
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith('SUPABASE_SERVICE_ROLE_KEY=')) {
          lines[i] = `SUPABASE_SERVICE_ROLE_KEY=${serviceRoleKey.trim()}`;
          updated = true;
          break;
        }
      }
      
      if (!updated) {
        // Add it if it doesn't exist
        lines.push(`SUPABASE_SERVICE_ROLE_KEY=${serviceRoleKey.trim()}`);
        updated = true;
      }
      
      const newEnvContent = lines.join('\n');
      
      // Ask for confirmation
      const confirm = await question('\n💾 Do you want me to update your .env.local file? (yes/no): ');
      
      if (confirm.toLowerCase() === 'yes' || confirm.toLowerCase() === 'y') {
        fs.writeFileSync(envPath, newEnvContent);
        console.log('\n✅ SUCCESS! .env.local has been updated!\n');
        console.log('📋 NEXT STEPS:');
        console.log('   1. Restart your development server:');
        console.log('      - Press Ctrl+C in the terminal');
        console.log('      - Run: npm run dev\n');
        console.log('   2. Test the connection:');
        console.log('      Run: node check-service-role-key.js\n');
        console.log('   3. Try creating a teacher:');
        console.log('      - Login as admin');
        console.log('      - Go to Admin → Manage Teachers');
        console.log('      - Click "Add New Teacher"\n');
        console.log('🎉 You should now be able to create teachers!\n');
      } else {
        console.log('\n⏭️  File not updated. You can manually update it later.\n');
        console.log('📝 To update manually:');
        console.log('   1. Open: c:\\Users\\lenovo\\university-attendance-system\\.env.local');
        console.log('   2. Find the line: SUPABASE_SERVICE_ROLE_KEY=...');
        console.log('   3. Replace with your new key');
        console.log('   4. Save the file');
        console.log('   5. Restart your dev server\n');
      }
      
    } else {
      console.log('⚠️  UNEXPECTED KEY FORMAT');
      console.log(`   Your key starts with: ${serviceRoleKey.substring(0, 20)}`);
      console.log('   Expected to start with: eyJhbGciOi\n');
      console.log('   This might still work, but please verify you copied the correct key from:');
      console.log('   Supabase → Settings ⚙️ → API → Project API keys → service_role\n');
      
      const forceUpdate = await question('❓ Do you want to try using this key anyway? (yes/no): ');
      
      if (forceUpdate.toLowerCase() === 'yes' || forceUpdate.toLowerCase() === 'y') {
        const envPath = path.join(__dirname, '.env.local');
        let envContent = fs.readFileSync(envPath, 'utf8');
        const lines = envContent.split('\n');
        
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].startsWith('SUPABASE_SERVICE_ROLE_KEY=')) {
            lines[i] = `SUPABASE_SERVICE_ROLE_KEY=${serviceRoleKey.trim()}`;
            break;
          }
        }
        
        fs.writeFileSync(envPath, lines.join('\n'));
        console.log('\n✅ Updated .env.local with your key.');
        console.log('   Restart your server and test it!\n');
      }
    }
    
  } else {
    console.log('\n👍 No problem! Here\'s what you need to do:\n');
    console.log('1. Open your browser');
    console.log('2. Go to: https://app.supabase.com');
    console.log('3. Select your project: zoqdtiscfyieyiqtlbmm');
    console.log('4. Click Settings ⚙️ → API');
    console.log('5. Find "service_role" key under "Project API keys"');
    console.log('6. Click "Reveal" then "Copy"');
    console.log('7. Run this script again: node get-service-role-key-helper.js\n');
    console.log('📖 For detailed instructions, see: GET_SERVICE_ROLE_KEY.md\n');
  }
  
  rl.close();
}

main().catch(err => {
  console.error('Error:', err);
  rl.close();
});
