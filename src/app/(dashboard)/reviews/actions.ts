"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import type { Database } from "@/lib/supabase/types";

function revalidateAfterChange() {
  revalidatePath("/reviews");
}

async function getContext() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  return { supabase, userId: user.id };
}

async function getOrCreateReview(supabase: SupabaseClient<Database>, userId: string, weekNumber: number) {
  const { data: existing } = await supabase
    .from("weekly_reviews")
    .select("*")
    .eq("user_id", userId)
    .eq("week_number", weekNumber)
    .maybeSingle();

  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("weekly_reviews")
    .insert({ user_id: userId, week_number: weekNumber })
    .select("*")
    .single();

  if (error) throw new Error(`Failed to create review: ${error.message}`);
  return created;
}

export type ReviewFields = Partial<{
  learned: string;
  built: string;
  difficult: string;
  solvedIndependently: string;
  aiHelpedWith: string;
  copiedWithoutUnderstanding: string;
  toRevise: string;
  nextWeekGoals: string;
}>;

export async function saveReviewDraftAction(weekNumber: number, fields: ReviewFields) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateReview(supabase, userId, weekNumber);
  if (row.locked) throw new Error("This week's review is locked and can no longer be edited.");

  await supabase
    .from("weekly_reviews")
    .update({
      ...(fields.learned !== undefined && { learned: fields.learned }),
      ...(fields.built !== undefined && { built: fields.built }),
      ...(fields.difficult !== undefined && { difficult: fields.difficult }),
      ...(fields.solvedIndependently !== undefined && { solved_independently: fields.solvedIndependently }),
      ...(fields.aiHelpedWith !== undefined && { ai_helped_with: fields.aiHelpedWith }),
      ...(fields.copiedWithoutUnderstanding !== undefined && {
        copied_without_understanding: fields.copiedWithoutUnderstanding,
      }),
      ...(fields.toRevise !== undefined && { to_revise: fields.toRevise }),
      ...(fields.nextWeekGoals !== undefined && { next_week_goals: fields.nextWeekGoals }),
    })
    .eq("id", row.id);
  revalidateAfterChange();
}

export async function lockReviewAction(weekNumber: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateReview(supabase, userId, weekNumber);
  if (row.locked) return;

  const hasContent = row.learned || row.built || row.difficult || row.next_week_goals;
  if (!hasContent) {
    throw new Error("Write something real in at least one field before locking this review.");
  }

  await supabase.from("weekly_reviews").update({ locked: true, locked_at: new Date().toISOString() }).eq("id", row.id);
  revalidateAfterChange();
}
