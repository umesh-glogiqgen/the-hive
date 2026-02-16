import { createClient } from "@supabase/supabase-js";

// Use placeholder values during build if env vars not set
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';

// Server-side client with full admin access — only use in API routes
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
