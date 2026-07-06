import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase client. Only initialized when both env vars are present, so the app
 * still runs in local "demo mode" (localStorage) when they're absent — no crash,
 * no config required to explore the UI.
 *
 * Set these in `.env.local` (dev) and in Vercel's Environment Variables (prod):
 *   VITE_SUPABASE_URL
 *   VITE_SUPABASE_ANON_KEY
 * The anon key is safe to expose in the browser; Row Level Security protects data.
 */
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isCloudEnabled: boolean = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isCloudEnabled
  ? createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;
