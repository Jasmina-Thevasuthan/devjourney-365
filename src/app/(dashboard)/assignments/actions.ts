"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { statusForScore } from "@/lib/grading";
import type { Database } from "@/lib/supabase/types";

function revalidateAfterChange() {
  revalidatePath("/assignments");
}

async function getContext() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  return { supabase, userId: user.id };
}

async function getOrCreateSubmission(supabase: SupabaseClient<Database>, userId: string, dayNumber: number) {
  const { data: existing } = await supabase
    .from("assignment_submissions")
    .select("*")
    .eq("user_id", userId)
    .eq("day_number", dayNumber)
    .maybeSingle();

  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("assignment_submissions")
    .insert({ user_id: userId, day_number: dayNumber })
    .select("*")
    .single();

  if (error) throw new Error(`Failed to create submission: ${error.message}`);
  return created;
}

export async function saveSubmissionDraftAction(
  dayNumber: number,
  fields: { githubUrl?: string; demoUrl?: string; submissionNotes?: string }
) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateSubmission(supabase, userId, dayNumber);

  const update: Record<string, string> = {};
  if (fields.githubUrl !== undefined) update.github_url = fields.githubUrl;
  if (fields.demoUrl !== undefined) update.demo_url = fields.demoUrl;
  if (fields.submissionNotes !== undefined) update.submission_notes = fields.submissionNotes;

  await supabase
    .from("assignment_submissions")
    .update({ ...update, status: row.status === "not_started" ? "in_progress" : row.status })
    .eq("id", row.id);

  revalidateAfterChange();
}

export async function submitAssignmentAction(dayNumber: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateSubmission(supabase, userId, dayNumber);

  const hasEvidence = row.github_url || row.demo_url || row.submission_notes;
  if (!hasEvidence) {
    throw new Error("Add a GitHub link, demo link, or submission notes before submitting.");
  }

  await supabase
    .from("assignment_submissions")
    .update({ status: "submitted", submitted_at: new Date().toISOString() })
    .eq("id", row.id);

  revalidateAfterChange();
}

export async function withdrawSubmissionAction(dayNumber: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateSubmission(supabase, userId, dayNumber);
  await supabase
    .from("assignment_submissions")
    .update({ status: "in_progress", submitted_at: null })
    .eq("id", row.id);
  revalidateAfterChange();
}

// The mentor-grading step: scores and feedback only ever come from this deliberate action,
// never computed/assumed elsewhere, so "passed" always reflects an actual evaluated score.
export async function gradeSubmissionAction(dayNumber: number, score: number, feedback: string) {
  if (score < 0 || score > 100) throw new Error("Score must be between 0 and 100.");

  const { supabase, userId } = await getContext();
  const row = await getOrCreateSubmission(supabase, userId, dayNumber);

  await supabase
    .from("assignment_submissions")
    .update({
      score,
      feedback,
      status: statusForScore(score),
      graded_at: new Date().toISOString(),
    })
    .eq("id", row.id);

  revalidateAfterChange();
}

export async function uploadAssignmentScreenshotAction(dayNumber: number, formData: FormData) {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;

  const { supabase, userId } = await getContext();
  const row = await getOrCreateSubmission(supabase, userId, dayNumber);

  const extension = file.name.split(".").pop() ?? "png";
  const path = `${userId}/assignment-${dayNumber}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage.from("screenshots").upload(path, file);
  if (uploadError) throw new Error(`Failed to upload screenshot: ${uploadError.message}`);

  const current = (row.screenshot_paths as string[]) ?? [];
  await supabase
    .from("assignment_submissions")
    .update({ screenshot_paths: [...current, path] })
    .eq("id", row.id);

  revalidateAfterChange();
}

export async function removeAssignmentScreenshotAction(dayNumber: number, path: string) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreateSubmission(supabase, userId, dayNumber);

  await supabase.storage.from("screenshots").remove([path]);

  const current = (row.screenshot_paths as string[]) ?? [];
  await supabase
    .from("assignment_submissions")
    .update({ screenshot_paths: current.filter((p) => p !== path) })
    .eq("id", row.id);

  revalidateAfterChange();
}
