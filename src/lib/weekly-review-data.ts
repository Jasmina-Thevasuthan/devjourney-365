import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { TOTAL_WEEKS } from "../../curriculum/schema";

export type WeeklyReview = {
  weekNumber: number;
  learned: string;
  built: string;
  difficult: string;
  solvedIndependently: string;
  aiHelpedWith: string;
  copiedWithoutUnderstanding: string;
  toRevise: string;
  nextWeekGoals: string;
  locked: boolean;
  lockedAt: string | null;
};

function emptyReview(weekNumber: number): WeeklyReview {
  return {
    weekNumber,
    learned: "",
    built: "",
    difficult: "",
    solvedIndependently: "",
    aiHelpedWith: "",
    copiedWithoutUnderstanding: "",
    toRevise: "",
    nextWeekGoals: "",
    locked: false,
    lockedAt: null,
  };
}

export async function getAllWeeklyReviews(): Promise<Map<number, WeeklyReview>> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data } = await supabase.from("weekly_reviews").select("*").eq("user_id", user.id);

  const map = new Map<number, WeeklyReview>();
  for (let week = 1; week <= TOTAL_WEEKS; week++) {
    map.set(week, emptyReview(week));
  }
  for (const row of data ?? []) {
    map.set(row.week_number, {
      weekNumber: row.week_number,
      learned: row.learned ?? "",
      built: row.built ?? "",
      difficult: row.difficult ?? "",
      solvedIndependently: row.solved_independently ?? "",
      aiHelpedWith: row.ai_helped_with ?? "",
      copiedWithoutUnderstanding: row.copied_without_understanding ?? "",
      toRevise: row.to_revise ?? "",
      nextWeekGoals: row.next_week_goals ?? "",
      locked: row.locked,
      lockedAt: row.locked_at,
    });
  }
  return map;
}
