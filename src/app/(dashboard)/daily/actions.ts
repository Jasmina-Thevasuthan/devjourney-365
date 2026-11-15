"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import type { ProgressStatus } from "@/lib/daily-learning-data";
import type { Database } from "@/lib/supabase/types";

/**
 * Every action returns a result instead of throwing, so the Today page can show a real
 * "Saved" or a real error message. Production builds hide thrown error messages from the client.
 */
export type ActionResult = { ok: true } | { ok: false; error: string };

type Supabase = SupabaseClient<Database>;
type ProgressRow = Database["public"]["Tables"]["daily_progress"]["Row"];

const OK: ActionResult = { ok: true };
function fail(error: string): ActionResult {
  return { ok: false, error };
}

function revalidateAfterChange() {
  revalidatePath("/");
  revalidatePath("/daily");
  revalidatePath("/roadmap");
  revalidatePath("/progress");
}

async function getContext() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  return { supabase, userId: user.id };
}

/**
 * Returns the one progress row for (user, day), creating it if needed. The table has a
 * unique (user_id, day_number) constraint, so if two saves race to create it, the loser just
 * re-reads the row the winner created — never a duplicate, never a failed save.
 */
async function getOrCreateProgressRow(supabase: Supabase, userId: string, dayNumber: number): Promise<ProgressRow> {
  const select = () =>
    supabase.from("daily_progress").select("*").eq("user_id", userId).eq("day_number", dayNumber).maybeSingle();

  const { data: existing, error: readError } = await select();
  if (readError) throw new Error(readError.message);
  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("daily_progress")
    .insert({ user_id: userId, day_number: dayNumber })
    .select("*")
    .single();
  if (created) return created;

  if (error?.code === "23505") {
    const { data: raced } = await select();
    if (raced) return raced;
  }
  throw new Error(error?.message ?? "Could not create today's progress record.");
}

function bumpToInProgress(current: ProgressStatus): ProgressStatus {
  return current === "not_started" ? "in_progress" : current;
}

async function updateProgress(
  dayNumber: number,
  buildUpdate: (row: ProgressRow) => Database["public"]["Tables"]["daily_progress"]["Update"]
): Promise<ActionResult> {
  try {
    const { supabase, userId } = await getContext();
    const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
    const { error } = await supabase.from("daily_progress").update(buildUpdate(row)).eq("id", row.id);
    if (error) return fail(error.message);
    revalidateAfterChange();
    return OK;
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Something went wrong while saving.");
  }
}

function setMembership(current: unknown, index: number, checked: boolean): number[] {
  const list = Array.isArray(current) ? (current as number[]) : [];
  const without = list.filter((i) => i !== index);
  return checked ? [...without, index].sort((a, b) => a - b) : without;
}

// Checking or unchecking an item never changes a completed day back to "in progress" — editing
// an old day must not rewrite its history.
export async function setTaskCheckedAction(dayNumber: number, index: number, checked: boolean) {
  return updateProgress(dayNumber, (row) => ({
    completed_task_indices: setMembership(row.completed_task_indices, index, checked),
    status: bumpToInProgress(row.status as ProgressStatus),
  }));
}

export async function setExerciseCheckedAction(dayNumber: number, index: number, checked: boolean) {
  return updateProgress(dayNumber, (row) => ({
    completed_exercise_indices: setMembership(row.completed_exercise_indices, index, checked),
    status: bumpToInProgress(row.status as ProgressStatus),
  }));
}

/** "What did I learn today?" is stored in `notes`, "What was difficult?" in `blockers` — the same
 * columns as before, so every note already written stays exactly where it was. */
export async function saveReflectionAction(dayNumber: number, fields: { notes?: string; blockers?: string }) {
  return updateProgress(dayNumber, () => ({
    ...(fields.notes !== undefined && { notes: fields.notes }),
    ...(fields.blockers !== undefined && { blockers: fields.blockers }),
  }));
}

export async function saveGithubUrlAction(dayNumber: number, githubUrl: string) {
  const trimmed = githubUrl.trim();
  if (trimmed && !/^https?:\/\//i.test(trimmed)) return fail("Links need to start with https://");
  return updateProgress(dayNumber, () => ({ github_url: trimmed || null }));
}

export async function setConfidenceAction(dayNumber: number, rating: number) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail("Confidence must be between 1 and 5.");
  return updateProgress(dayNumber, (row) => ({
    confidence_rating: rating,
    status: bumpToInProgress(row.status as ProgressStatus),
  }));
}

/**
 * Sums every finished session for the day into actual_minutes. Only real start/stop timestamps
 * count — the timer never invents time and never completes anything on its own.
 */
async function recomputeMinutes(supabase: Supabase, userId: string, dayNumber: number) {
  const { data: sessions, error } = await supabase
    .from("learning_sessions")
    .select("started_at, ended_at")
    .eq("user_id", userId)
    .eq("day_number", dayNumber)
    .not("ended_at", "is", null);
  if (error) throw new Error(error.message);

  const totalSeconds = (sessions ?? []).reduce((sum, s) => {
    const seconds = (new Date(s.ended_at!).getTime() - new Date(s.started_at).getTime()) / 1000;
    return sum + Math.max(0, seconds);
  }, 0);
  return Math.round(totalSeconds / 60);
}

export async function startTimerAction(dayNumber: number): Promise<ActionResult> {
  try {
    const { supabase, userId } = await getContext();
    const row = await getOrCreateProgressRow(supabase, userId, dayNumber);

    const { data: alreadyActive } = await supabase
      .from("learning_sessions")
      .select("id")
      .eq("user_id", userId)
      .eq("day_number", dayNumber)
      .is("ended_at", null)
      .limit(1);

    if (!alreadyActive?.length) {
      const { error } = await supabase
        .from("learning_sessions")
        .insert({ user_id: userId, day_number: dayNumber, started_at: new Date().toISOString() });
      if (error) return fail(error.message);
    }

    await supabase
      .from("daily_progress")
      .update({ status: bumpToInProgress(row.status as ProgressStatus) })
      .eq("id", row.id);

    revalidateAfterChange();
    return OK;
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Could not start the timer.");
  }
}

/** Used for both Pause and Stop: either way the running session ends and its real elapsed time
 * is recorded. Resuming simply starts a new session that adds to the same day's total. */
export async function stopTimerAction(dayNumber: number): Promise<ActionResult> {
  try {
    const { supabase, userId } = await getContext();
    const { error: endError } = await supabase
      .from("learning_sessions")
      .update({ ended_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("day_number", dayNumber)
      .is("ended_at", null);
    if (endError) return fail(endError.message);

    const totalMinutes = await recomputeMinutes(supabase, userId, dayNumber);
    const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
    const { error } = await supabase.from("daily_progress").update({ actual_minutes: totalMinutes }).eq("id", row.id);
    if (error) return fail(error.message);

    revalidateAfterChange();
    return OK;
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Could not stop the timer.");
  }
}

/**
 * Completing a day requires every task on the day's checklist to be ticked, checked here on the
 * server (not just in the UI). Completing an already-completed day is a no-op, so the original
 * completion time is never overwritten and there is never a second completion record.
 */
export async function markCompleteAction(dayNumber: number): Promise<ActionResult> {
  try {
    const { supabase, userId } = await getContext();
    const row = await getOrCreateProgressRow(supabase, userId, dayNumber);
    if (row.status === "completed") return OK;

    const { data: day, error: dayError } = await supabase
      .from("curriculum_days")
      .select("tasks")
      .eq("day_number", dayNumber)
      .maybeSingle();
    if (dayError) return fail(dayError.message);

    const taskCount = Array.isArray(day?.tasks) ? day.tasks.length : 0;
    const checked = new Set(Array.isArray(row.completed_task_indices) ? (row.completed_task_indices as number[]) : []);
    const remaining = Array.from({ length: taskCount }, (_, i) => i).filter((i) => !checked.has(i)).length;
    if (remaining > 0) {
      return fail(`Tick off the remaining ${remaining} checklist ${remaining === 1 ? "item" : "items"} first.`);
    }

    const { error } = await supabase
      .from("daily_progress")
      .update({ status: "completed", completed_at: new Date().toISOString() })
      .eq("id", row.id);
    if (error) return fail(error.message);

    revalidateAfterChange();
    return OK;
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Could not complete the day.");
  }
}

/** Reopening keeps every note, tick, rating and logged minute — it only clears the completed flag. */
export async function reopenDayAction(dayNumber: number) {
  return updateProgress(dayNumber, () => ({ status: "in_progress", completed_at: null }));
}

export async function uploadScreenshotAction(dayNumber: number, formData: FormData): Promise<ActionResult> {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return fail("Choose an image first.");

  try {
    const { supabase, userId } = await getContext();
    const row = await getOrCreateProgressRow(supabase, userId, dayNumber);

    const extension = file.name.split(".").pop() ?? "png";
    const path = `${userId}/day-${dayNumber}/${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage.from("screenshots").upload(path, file);
    if (uploadError) return fail(`Upload failed: ${uploadError.message}`);

    const current = (row.screenshot_paths as string[]) ?? [];
    const { error } = await supabase
      .from("daily_progress")
      .update({ screenshot_paths: [...current, path] })
      .eq("id", row.id);
    if (error) return fail(error.message);

    revalidateAfterChange();
    return OK;
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Upload failed.");
  }
}

export async function removeScreenshotAction(dayNumber: number, path: string): Promise<ActionResult> {
  try {
    const { supabase, userId } = await getContext();
    const row = await getOrCreateProgressRow(supabase, userId, dayNumber);

    const current = (row.screenshot_paths as string[]) ?? [];
    if (!current.includes(path)) return OK;

    await supabase.storage.from("screenshots").remove([path]);
    const { error } = await supabase
      .from("daily_progress")
      .update({ screenshot_paths: current.filter((p) => p !== path) })
      .eq("id", row.id);
    if (error) return fail(error.message);

    revalidateAfterChange();
    return OK;
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Could not remove the screenshot.");
  }
}
