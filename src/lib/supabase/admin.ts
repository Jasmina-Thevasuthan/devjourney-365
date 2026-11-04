import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

/**
 * Service-role client. Bypasses RLS — server-only, never import from a Client Component.
 *
 * As of Stage 9, the app itself uses `@/lib/supabase/server`'s session-scoped client
 * everywhere, with RLS as the real enforcement. This client is no longer used by any page or
 * Server Action — kept for seed/admin scripts and any future cross-user mentor/admin
 * operation that must legitimately bypass RLS.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

// The demo learner seeded in supabase/seed.sql — useful for local testing/debugging scripts.
export const DEMO_USER_ID = "a0000000-0000-0000-0000-000000000001";
