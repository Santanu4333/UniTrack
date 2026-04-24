// Script to help set up Supabase service role key
console.log('🔐 Supabase Service Role Key Setup');
console.log('=====================================\n');

console.log('To get your Supabase Service Role Key:');
console.log('1. Go to https://supabase.com/dashboard');
console.log('2. Select your project (zoqdtiscfyieyiqtlbmm)');
console.log('3. Go to Project Settings → API');
console.log('4. Copy the "service_role" key (NOT the anon key)');
console.log('5. Add it to your .env.local file as SUPABASE_SERVICE_ROLE_KEY\n');

console.log('Your current .env.local file:');
console.log('NEXT_PUBLIC_SUPABASE_URL=https://zoqdtiscfyieyiqtlbmm.supabase.co');
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
console.log('');
console.log('Add this line to your .env.local file:');
console.log('SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here');
console.log('');
console.log('⚠️  The service role key gives full access to your database!');
console.log('   Keep it secret and never share it publicly.');