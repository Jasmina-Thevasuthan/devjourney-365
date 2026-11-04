import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";

export type Profile = {
  displayName: string;
  startDate: string;
  dailyTargetMinutes: number;
  weeklyTargetMinutes: number;
  timezone: string;
};

export async function getProfile(): Promise<Profile> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();

  return {
    displayName: data?.display_name ?? "Learner",
    startDate: data?.start_date ?? "2026-11-04",
    dailyTargetMinutes: data?.daily_target_minutes ?? 180,
    weeklyTargetMinutes: data?.weekly_target_minutes ?? 1260,
    timezone: data?.timezone ?? "Asia/Colombo",
  };
}
