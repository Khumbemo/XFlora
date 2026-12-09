// Shared Supabase client. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.
// Without them, accounts and the online gallery are unavailable and the app runs in guest mode.
import { createClient } from '@supabase/supabase-js';

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = URL_ && KEY ? createClient(URL_, KEY) : null;
export const isOnline = Boolean(supabase);
