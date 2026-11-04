"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import type { ProgressStatus } from "@/lib/daily-learning-data";
import type { Database } from "@/lib/supabase/types";

function revalidateAfterChange() {
  revalidatePath("/daily");
  revalidatePath("/");
  revalidatePath("/roadmap");
}

async function getContext() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  return { supabase, userId: user.id };
}

async function getOrCreateProgressRow(supabase: SupabaseClient<Database>, userId: string, dayNumber: number) {
  const { data: existing } = await supabase
    .from("daily_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("day_number", dayNumber)
    .maybeSingle();

  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("daily_progress")
    .insert({ user_id: userId, day_number: dayNumber })
    .select("*")
    .single();

  if (error) throw new Error(`Failed to create progress row: ${error.message}`);
  return created;
}

function bumpToInProgress(current: ProgressStatus): ProgressStatus {
  return current === "not_started" ? "in_progress" : current;
}

export async function toggleTaskAction(dayNumber: number, index: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
  const current = (row.completed_task_indices as number[]) ?? [];
  const next = current.includes(index) ? current.filter((i) => i !== index) : [...current, index];

  await supabase
    .from("daily_progress")
    .update({
      completed_task_indices: next,
      status: bumpToInProgress(row.status as ProgressStatus),
    })
    .eq("id", row.id);

  revalidateAfterChange();
}

export async function toggleExerciseAction(dayNumber: number, index: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
  const current = (row.completed_exercise_indices as number[]) ?? [];
  const next = current.includes(index) ? current.filter((i) => i !== index) : [...current, index];

  await supabase
    .from("daily_progress")
    .update({
      completed_exercise_indices: next,
      status: bumpToInProgress(row.status as ProgressStatus),
    })
    .eq("id", row.id);

  revalidateAfterChange();
}

export async function saveNotesAction(dayNumber: number, notes: string) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
  await supabase.from("daily_progress").update({ notes }).eq("id", row.id);
  revalidateAfterChange();
}

export async function saveBlockersAction(dayNumber: number, blockers: string) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
  await supabase.from("daily_progress").update({ blockers }).eq("id", row.id);
  revalidateAfterChange();
}

export async function saveGithubUrlAction(dayNumber: number, githubUrl: string) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
  await supabase.from("daily_progress").update({ github_url: githubUrl }).eq("id", row.id);
  revalidateAfterChange();
}

export async function setConfidenceAction(dayNumber: number, rating: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
  await supabase
    .from("daily_progress")
    .update({ confidence_rating: rating, status: bumpToInProgress(row.status as ProgressStatus) })
    .eq("id", row.id);
  revalidateAfterChange();
}

export async function startTimerAction(dayNumber: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);

  const { data: alreadyActive } = await supabase
    .from("learning_sessions")
    .select("id")
    .eq("user_id", userId)
    .eq("day_number", dayNumber)
    .is("ended_at", null)
    .maybeSingle();

  if (!alreadyActive) {
    await supabase.from("learning_sessions").insert({
      user_id: userId,
      day_number: dayNumber,
      started_at: new Date().toISOString(),
    });
  }

  await supabase
    .from("daily_progress")
    .update({ status: bumpToInProgress(row.status as ProgressStatus) })
    .eq("id", row.id);

  revalidateAfterChange();
}

export async function stopTimerAction(dayNumber: number) {
  const { supabase, userId } = await getContext();

  const { data: active } = await supabase
    .from("learning_sessions")
    .select("id, started_at")
    .eq("user_id", userId)
    .eq("day_number", dayNumber)
    .is("ended_at", null)
    .maybeSingle();

  if (active) {
    await supabase.from("learning_sessions").update({ ended_at: new Date().toISOString() }).eq("id", active.id);
  }

  const { data: allSessions } = await supabase
    .from("learning_sessions")
    .select("started_at, ended_at")
    .eq("user_id", userId)
    .eq("day_number", dayNumber)
    .not("ended_at", "is", null);

  const totalMinutes = (allSessions ?? []).reduce((sum, s) => {
    const minutes = (new Date(s.ended_at!).getTime() - new Date(s.started_at).getTime()) / 60000;
    return sum + Math.max(0, Math.round(minutes));
  }, 0);

  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
  await supabase.from("daily_progress").update({ actual_minutes: totalMinutes }).eq("id", row.id);

  revalidateAfterChange();
}

// Explicitly separate from the timer: finishing a timer session never completes a day on its
// own. Only this user-initiated action can.
export async function markCompleteAction(dayNumber: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
  await supabase
    .from("daily_progress")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", row.id);
  revalidateAfterChange();
}

export async function reopenDayAction(dayNumber: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
  await supabase.from("daily_progress").update({ status: "in_progress", completed_at: null }).eq("id", row.id);
  revalidateAfterChange();
}

export async function uploadScreenshotAction(dayNumber: number, formData: FormData) {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;

  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);

  const extension = file.name.split(".").pop() ?? "png";
  const path = `${userId}/day-${dayNumber}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage.from("screenshots").upload(path, file);
  if (uploadError) throw new Error(`Failed to upload screenshot: ${uploadError.message}`);

  const current = (row.screenshot_paths as string[]) ?? [];
  await supabase
    .from("daily_progress")
    .update({ screenshot_paths: [...current, path] })
    .eq("id", row.id);

  revalidateAfterChange();
}

export async function removeScreenshotAction(dayNumber: number, path: string) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateProgressRow(supabase, userId, dayNumber);

  await supabase.storage.from("screenshots").remove([path]);

  const current = (row.screenshot_paths as string[]) ?? [];
  await supabase
    .from("daily_progress")
    .update({ screenshot_paths: current.filter((p) => p !== path) })
    .eq("id", row.id);

  revalidateAfterChange();
}
