export type SupabaseConfig = { url: string; key: string };

/**
 * A missing Supabase project is an expected setup state, not an application
 * failure. Callers use `null` to render the setup guidance instead of crashing.
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return null;
  }
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}
