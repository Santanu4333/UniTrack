-- Add programme column to users table for student course tracking
-- Run this in Supabase Dashboard → SQL Editor

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS programme VARCHAR(50) DEFAULT 'BCA';

-- Add comment to document the column
COMMENT ON COLUMN users.programme IS 'Student programme/course: BCA, MCA, MBA, BBA, B.Tech, M.Tech, etc.';

-- Verify the column was added
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'users' AND column_name = 'programme';
