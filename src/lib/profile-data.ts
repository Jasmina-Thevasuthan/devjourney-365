import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { DEFAULT_START_DATE, parseStartDate } from "@/lib/learning-date";

/**
 * The signed-in learner's own start date from Settings. Every "what day is it?" calculation
 * should use this rather than the hardcoded default, so all pages agree. Cached per request.
 */
export const getLearnerStartDate = cache(async (): Promise<Date> => {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("start_date").eq("id", user.id).maybeSingle();
  return data?.start_date ? parseStartDate(data.start_date) : DEFAULT_START_DATE;
});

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
