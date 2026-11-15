"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import type { ActionResult } from "@/app/(dashboard)/daily/actions";

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export type ProfileFields = {
  displayName: string;
  startDate: string;
  dailyTargetMinutes: number;
};

/** Saves only the settings shown on the page; other profile columns are left exactly as they are. */
export async function updateProfileAction(fields: ProfileFields): Promise<ActionResult> {
  const displayName = fields.displayName.trim();
  if (!displayName) return { ok: false, error: "Add a display name." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.startDate)) return { ok: false, error: "Pick a valid start date." };
  if (!Number.isInteger(fields.dailyTargetMinutes) || fields.dailyTargetMinutes < 30 || fields.dailyTargetMinutes > 960) {
    return { ok: false, error: "Daily target must be between 30 and 960 minutes." };
  }

  try {
    const user = await getCurrentUser();
    const supabase = await createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: displayName,
        start_date: fields.startDate,
        daily_target_minutes: fields.dailyTargetMinutes,
      })
      .eq("id", user.id);
    if (error) return { ok: false, error: error.message };

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Couldn't save your settings." };
  }
}

/** Changes the signed-in user's password through Supabase Auth (the session proves who it is). */
export async function changePasswordAction(newPassword: string, confirmPassword: string): Promise<ActionResult> {
  if (newPassword.length < 8) return { ok: false, error: "Use at least 8 characters." };
  if (newPassword !== confirmPassword) return { ok: false, error: "The two passwords don't match." };

  try {
    await getCurrentUser();
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Couldn't change your password." };
  }
}
