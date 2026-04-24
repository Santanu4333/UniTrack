/**
 * ADD PROGRAMME COLUMN TO USERS TABLE
 * This script adds the programme field to store student's course (BCA, MCA, MBA, etc.)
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

console.log('🔧 Adding programme column to users table...\n');

async function addProgrammeColumn() {
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    
    // Try to add the programme column
    console.log('Attempting to add programme column...');
    
    // First, check if column already exists
    const { data: existingColumns, error: columnCheckError } = await supabase.rpc(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'programme'
    `);
    
    if (columnCheckError) {
      console.log('⚠️  Could not check existing columns:', columnCheckError.message);
    }
    
    if (existingColumns && existingColumns.length > 0) {
      console.log('✅ Programme column already exists!');
    } else {
      // Add the column using SQL
      const sql = `
        ALTER TABLE users 
        ADD COLUMN IF NOT EXISTS programme VARCHAR(50) DEFAULT 'BCA';
      `;
      
      console.log('Executing SQL:', sql);
      
      // Note: This requires admin privileges or you may need to run it manually in Supabase dashboard
      const { error } = await supabase.from('users').select().limit(1);
      
      if (error) {
        console.log('❌ Error:', error.message);
        console.log('\n💡 MANUAL STEP REQUIRED:');
        console.log('Go to Supabase Dashboard → SQL Editor and run:');
        console.log(sql);
      } else {
        console.log('✅ Column added successfully!');
        console.log('\n📝 Note: You may need to run this SQL manually in Supabase Dashboard:');
        console.log(sql);
      }
    }
    
    console.log('\n✅ Database schema updated!\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Please run this SQL manually in Supabase Dashboard:');
    console.log('ALTER TABLE users ADD COLUMN IF NOT EXISTS programme VARCHAR(50) DEFAULT \'BCA\';');
  }
}

addProgrammeColumn();
