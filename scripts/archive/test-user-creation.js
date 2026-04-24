const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testUserCreation() {
  console.log('🧪 Testing User Creation...\n');
  
  // Test data
  const testData = {
    email: 'test.teacher@example.com',
    password: 'TestPass123!',
    name: 'Test Teacher',
    role: 'teacher',
    employeeId: 'EMP001',
    department: 'computer-science'
  };
  
  console.log('📝 Test Data:');
  console.log('- Email:', testData.email);
  console.log('- Name:', testData.name);
  console.log('- Role:', testData.role);
  console.log('- Employee ID:', testData.employeeId);
  console.log('- Department:', testData.department);
  console.log('');
  
  try {
    // Step 1: Try to create user in Supabase Auth
    console.log('1️⃣ Creating user in Supabase Auth...');
    const authResponse = await supabase.auth.admin.createUser({
      email: testData.email,
      password: testData.password,
      email_confirm: true,
      user_metadata: {
        name: testData.name,
        role: testData.role,
        employeeId: testData.employeeId,
        department: testData.department,
      },
    });
    
    if (authResponse.error) {
      console.error('❌ Auth Error:', authResponse.error.message);
      console.error('Error Details:', authResponse.error);
      return;
    }
    
    console.log('✅ Auth user created successfully');
    console.log('User ID:', authResponse.data.user.id);
    console.log('');
    
    // Step 2: Insert user data into users table
    console.log('2️⃣ Inserting user data into users table...');
    const dbResult = await supabase
      .from('users')
      .insert([{
        id: authResponse.data.user.id,
        email: testData.email,
        name: testData.name,
        role: testData.role,
        employee_id: testData.employeeId,
        department: testData.department,
      }]);
    
    if (dbResult.error) {
      console.error('❌ Database Error:', dbResult.error.message);
      console.error('Error Details:', dbResult.error);
      
      // Clean up auth user if DB insertion fails
      console.log('\n🧹 Cleaning up auth user...');
      await supabase.auth.admin.deleteUser(authResponse.data.user.id);
      return;
    }
    
    console.log('✅ User data inserted successfully');
    console.log('');
    
    // Step 3: Verify the user was created
    console.log('3️⃣ Verifying user creation...');
    const verifyResult = await supabase
      .from('users')
      .select('*')
      .eq('id', authResponse.data.user.id)
      .single();
    
    if (verifyResult.error) {
      console.error('❌ Verification Error:', verifyResult.error.message);
      return;
    }
    
    console.log('✅ User verified successfully');
    console.log('User Data:', verifyResult.data);
    console.log('');
    
    console.log('🎉 All tests passed! User creation works correctly.');
    
  } catch (error) {
    console.error('💥 Unexpected Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

testUserCreation();