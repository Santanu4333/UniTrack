import { createBrowserClient } from '@supabase/ssr';
import { Session, SupabaseClient } from '@supabase/supabase-js';

// Create a single supabase client for client-side operations
export const createSupabaseClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  // Check if environment variables are set
  if (!supabaseUrl || !supabaseKey) {
    // Silently handle missing Supabase environment variables
    throw new Error('Supabase URL and/or Anon Key are not set in environment variables');
  }
  
  return createBrowserClient(supabaseUrl, supabaseKey);
};

// Types
export type { Session, SupabaseClient };
