import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://demo.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/* ──────────────────────────────────────────────
   Demo Mode Detection
   When no real Supabase keys are configured,
   the app runs in demo mode with local data.
   ────────────────────────────────────────────── */
export const isDemoMode = !import.meta.env.VITE_SUPABASE_URL || 
                           import.meta.env.VITE_SUPABASE_URL === 'https://demo.supabase.co';
