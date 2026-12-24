import { createClient } from '@supabase/supabase-js';
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
// Supports Supabase's modern publishable key (preferred) or legacy anon key
const supabaseClientKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
    '';
export const isSupabaseConfigured = Boolean(supabaseUrl) &&
    Boolean(supabaseClientKey) &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    !supabaseClientKey.includes('YOUR_SUPABASE_ANON_KEY') &&
    !supabaseClientKey.includes('YOUR_SUPABASE_PUBLISHABLE_KEY');
export const supabase = isSupabaseConfigured
    ? createClient(supabaseUrl, supabaseClientKey, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
        },
    })
    : null;
