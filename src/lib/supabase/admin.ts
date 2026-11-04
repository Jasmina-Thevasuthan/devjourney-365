import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

/**
 * Service-role client. Bypasses RLS — server-only, never import from a Client Component.
 *
 * Used until Stage 9 adds real sign-in: queries are scoped to DEMO_USER_ID instead of a
 * session. Once auth lands, pages should switch to `@/lib/supabase/server`'s session-scoped
 * client and let RLS do the scoping.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

export const DEMO_USER_ID = "a0000000-0000-0000-0000-000000000001";
