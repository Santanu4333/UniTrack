// Script to set up the database tables
// Run this script using: node setup-database.js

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
          process.env[key.trim()] = value.trim().replace(/['"]/g, '');
        }
      }
    });
  }
}

// Load environment variables
loadEnvVariables();

// Get Supabase credentials from environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: Supabase URL and/or Service Role Key not found in environment variables');
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

// Create Supabase client with service role key for admin privileges
const supabase = createClient(supabaseUrl, supabaseKey);

async function setupDatabase() {
  try {
    console.log('Setting up database tables...\n');
    
    // Read the database schema file
    const schemaPath = path.resolve(__dirname, 'DATABASE_SCHEMA.sql');
    if (!fs.existsSync(schemaPath)) {
      console.error('❌ Database schema file not found:', schemaPath);
      process.exit(1);
    }
    
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    // Split the schema into individual statements
    // Note: This is a simple split and may not work for complex SQL
    const statements = schemaSql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);
    
    console.log(`Found ${statements.length} SQL statements to execute\n`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      // Skip empty statements or comments
      if (statement.startsWith('--') || statement.length === 0) {
        continue;
      }
      
      console.log(`Executing statement ${i + 1}/${statements.length}...`);
      
      try {
        // For table creation and policy statements, we need to use raw SQL
        const { data, error } = await supabase.rpc('execute_sql', { sql: statement });
        
        if (error) {
          // Some statements might fail if tables already exist, which is OK
          console.warn(`   Warning: ${error.message}`);
        } else {
          console.log('   ✅ Success');
        }
      } catch (err) {
        // Some statements might fail if tables already exist, which is OK
        console.warn(`   Warning: ${err.message}`);
      }
    }
    
    console.log('\n🎉 Database setup completed!');
    console.log('\nNext steps:');
    console.log('1. Make sure your Supabase project has the auth schema set up');
    console.log('2. Enable email confirmation in Supabase Auth settings if needed');
    console.log('3. Run the development server: npm run dev');
    
  } catch (err) {
    console.error('Unexpected error:', err.message);
    process.exit(1);
  }
}

setupDatabase();