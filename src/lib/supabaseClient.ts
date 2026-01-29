import { createBrowserClient } from '@supabase/auth-helpers-nextjs';

// Since we are using Next.js App Router, we should use the auth-helpers.
// This ensures that the session is stored in cookies, which middleware and server components can read.
export const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
