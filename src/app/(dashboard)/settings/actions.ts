"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export type ProfileFields = {
  displayName: string;
  startDate: string;
  dailyTargetMinutes: number;
  weeklyTargetMinutes: number;
  timezone: string;
};

export async function updateProfileAction(fields: ProfileFields) {
  const user = await getCurrentUser();
  const supabase = await createClient();

  await supabase
    .from("profiles")
    .update({
      display_name: fields.displayName,
      start_date: fields.startDate,
      daily_target_minutes: fields.dailyTargetMinutes,
      weekly_target_minutes: fields.weeklyTargetMinutes,
      timezone: fields.timezone,
    })
    .eq("id", user.id);

  revalidatePath("/", "layout");
}
