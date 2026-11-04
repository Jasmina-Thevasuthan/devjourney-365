import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * The real per-request authenticated user. Middleware already redirects unauthenticated
 * requests to /login before a page renders, so the redirect() here is a defensive fallback,
 * not the primary gate.
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  return user;
}
