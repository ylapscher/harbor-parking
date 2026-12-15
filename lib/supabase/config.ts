/**
 * True when the public Supabase credentials are present. The marketing
 * site and the /demo route work without them, so a fresh clone (or a
 * preview deploy) renders without a backend.
 */
export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
)
