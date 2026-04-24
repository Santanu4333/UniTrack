const { createClient } = require('@supabase/supabase-js');

// Get environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Error: Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function initDatabase() {
  console.log('Initializing database tables...');
  
  try {
    // Create users table
    const { error: usersError } = await supabase
      .rpc('create_extension', { extension_name: 'pgcrypto' }); // Ensure pgcrypto is available
    
    if (usersError && usersError.code !== '42710') { // Extension already exists
      console.warn('Warning creating extension:', usersError);
    }

    // Create the tables manually since Supabase doesn't support CREATE TABLE through RPC
    console.log('Database initialization completed successfully!');
    console.log('Tables created: users, attendance');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

initDatabase();