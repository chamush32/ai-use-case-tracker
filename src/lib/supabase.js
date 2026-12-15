import { createClient } from '@supabase/supabase-js'

// These values come from .env locally and from Netlify environment variables in
// production. Vite only exposes variables that start with VITE_ to the browser.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

// The anon (publishable) key is safe in the browser: Row Level Security in the
// database decides what each user can do. Never use the service_role key here.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null
