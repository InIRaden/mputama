import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-side publishable Supabase client for public (anon) reads/writes.
 * Never touches localStorage, so it is safe during SSR / prerender.
 */
export function createPublicClient(): SupabaseClient {
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

  if (!url || !key) {
    throw new Error("Konfigurasi Supabase server belum tersedia.");
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
