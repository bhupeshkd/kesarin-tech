import { createServerClient } from "@supabase/ssr";
import { createClient as createCoreClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Server Supabase clients.
 *
 * - `createClient()` — cookie-based SSR client. Carries the signed-in admin's
 *   JWT, so it runs under the `authenticated` RLS policies. Use in Server
 *   Components, Server Actions and the admin layout.
 * - `createAnonClient()` — plain anon-key client with no cookies. Use for
 *   public reads on the marketing site so the homepage stays static/ISR
 *   (calling `cookies()` there would force dynamic rendering).
 */

function supabaseUrl(): string {
  // Placeholder (never throws) so pages can render — and show the
  // "not configured" notice — before env vars are set. Real callers check
  // isSupabaseConfigured() before querying; getUser() with no session
  // cookies short-circuits to user:null without a network call.
  return process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
}

function anonKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.SUPABASE_ANON_KEY ??
    "placeholder-anon-key"
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY),
  );
}

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl(), anonKey(), {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component render — cookie writes are not
          // allowed there; the Proxy refreshes the session instead.
        }
      },
    },
  });
}

export function createAnonClient() {
  return createCoreClient(supabaseUrl(), anonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
