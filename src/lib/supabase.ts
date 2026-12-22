import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const SERVICE_IMAGES_BUCKET = "service-images";

const PLACEHOLDER_KEYS = new Set([
  "",
  "PASTE_YOUR_PUBLISHABLE_KEY_HERE",
  "YOUR_SUPABASE_ANON_KEY",
]);

export function getSupabaseConfig(): { url: string; anonKey: string } {
  return {
    url: (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim(),
    anonKey: (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim(),
  };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseConfig();
  return (
    (url.startsWith("https://") || url.startsWith("http://")) &&
    !PLACEHOLDER_KEYS.has(anonKey) &&
    anonKey.length > 20
  );
}

/**
 * Creates a stateless server-safe Supabase client.
 * When `accessToken` is supplied (from the authenticated admin HTTP-only cookie),
 * Supabase RLS evaluates policies as `authenticated` without needing a service role key.
 */
export function createSupabaseClient(accessToken?: string): SupabaseClient {
  const { url, anonKey } = getSupabaseConfig();
  if (!isSupabaseConfigured()) {
    throw new Error(
      "لم يتم ضبط مفتاح NEXT_PUBLIC_SUPABASE_ANON_KEY بعد. يرجى إضافته في ملف .env.local أو إعدادات Vercel."
    );
  }

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    ...(accessToken
      ? {
          global: {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        }
      : {}),
  });
}
