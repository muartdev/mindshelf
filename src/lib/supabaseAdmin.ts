import { createClient } from '@supabase/supabase-js';

// Server-side Supabase client with service role key.
// IMPORTANT: This must only be used on the server (never exposed to the browser).
const supabaseAdminUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabaseAdmin = createClient(supabaseAdminUrl, supabaseServiceRoleKey);

