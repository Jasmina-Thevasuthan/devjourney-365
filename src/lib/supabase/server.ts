import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/supabase/types";

/**
 * Server Component / Route Handler client, scoped to the signed-in user's session cookie.
 * Not usable yet for real auth (Stage 9 wires up sign-in) — use `adminClient` until then.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a Server Component without a mutable response — safe to ignore
            // as long as middleware also refreshes the session (added in Stage 9).
          }
        },
      },
    }
  );
}
