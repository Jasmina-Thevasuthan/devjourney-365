"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { statusForScore } from "@/lib/grading";
import { formatMentorFeedback, gradeWithMentor, MentorUnavailableError } from "@/lib/mentor-grading";
import type { ActionResult } from "@/app/(dashboard)/daily/actions";
import type { Database } from "@/lib/supabase/types";

type ReviewUpdate = Database["public"]["Tables"]["weekly_reviews"]["Update"];
type SubmissionUpdate = Database["public"]["Tables"]["assignment_submissions"]["Update"];

function fail(error: string): ActionResult {
  return { ok: false, error };
}
function message(e: unknown, fallback: string) {
  return e instanceof Error ? e.message : fallback;
}

function revalidateProgress() {
  revalidatePath("/progress");
  revalidatePath("/reviews");
  revalidatePath("/assignments");
  revalidatePath("/linkedin");
}

async function getContext() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  return { supabase, userId: user.id };
}

// ---------- Weekly review ----------

export type WeeklyReviewField = "learned" | "built" | "difficult" | "toRevise" | "nextWeekGoals";

function reviewPatch(field: WeeklyReviewField, value: string): ReviewUpdate {
  switch (field) {
    case "learned":
      return { learned: value };
    case "built":
      return { built: value };
    case "difficult":
      return { difficult: value };
    case "toRevise":
      return { to_revise: value };
    case "nextWeekGoals":
      return { next_week_goals: value };
  }
}

export async function saveWeeklyReviewFieldAction(
  weekNumber: number,
  field: WeeklyReviewField,
  value: string
): Promise<ActionResult> {
  try {
    const { supabase, userId } = await getContext();
    const { data: existing, error: readError } = await supabase
      .from("weekly_reviews")
      .select("id, locked")
      .eq("user_id", userId)
      .eq("week_number", weekNumber)
      .maybeSingle();
    if (readError) return fail(readError.message);
    if (existing?.locked) return fail("This week's review is locked and can't be edited.");

    // Upsert on the existing unique (user_id, week_number): never creates a second review.
    const { error } = await supabase
      .from("weekly_reviews")
      .upsert(
        { user_id: userId, week_number: weekNumber, ...reviewPatch(field, value) },
        { onConflict: "user_id,week_number" }
      );
    if (error) return fail(error.message);

    revalidateProgress();
    return { ok: true };
  } catch (e) {
    return fail(message(e, "Couldn't save the review."));
  }
}

export async function lockWeeklyReviewAction(weekNumber: number): Promise<ActionResult> {
  try {
    const { supabase, userId } = await getContext();
    const { data: row, error: readError } = await supabase
      .from("weekly_reviews")
      .select("*")
      .eq("user_id", userId)
      .eq("week_number", weekNumber)
      .maybeSingle();
    if (readError) return fail(readError.message);
    if (row?.locked) return { ok: true };
    if (!row || !(row.learned || row.built || row.difficult || row.to_revise || row.next_week_goals)) {
      return fail("Answer at least one question before finishing the review.");
    }
    const { error } = await supabase
      .from("weekly_reviews")
      .update({ locked: true, locked_at: new Date().toISOString() })
      .eq("id", row.id);
    if (error) return fail(error.message);
    revalidateProgress();
    return { ok: true };
  } catch (e) {
    return fail(message(e, "Couldn't finish the review."));
  }
}

// ---------- Weekly assignment submission ----------

export type SubmissionField = "githubUrl" | "demoUrl" | "submissionNotes";

export async function saveSubmissionFieldAction(
  dayNumber: number,
  field: SubmissionField,
  value: string
): Promise<ActionResult> {
  const trimmed = value.trim();
  if ((field === "githubUrl" || field === "demoUrl") && trimmed && !/^https?:\/\//i.test(trimmed)) {
    return fail("Links need to start with https://");
  }
  try {
    const { supabase, userId } = await getContext();
    const { data: existing, error: readError } = await supabase
      .from("assignment_submissions")
      .select("id, status")
      .eq("user_id", userId)
      .eq("day_number", dayNumber)
      .maybeSingle();
    if (readError) return fail(readError.message);

    const patch: SubmissionUpdate =
      field === "githubUrl"
        ? { github_url: trimmed || null }
        : field === "demoUrl"
          ? { demo_url: trimmed || null }
          : { submission_notes: value };

    const { error } = existing
      ? await supabase
          .from("assignment_submissions")
          .update({ ...patch, status: existing.status === "not_started" ? "in_progress" : existing.status })
          .eq("id", existing.id)
      : await supabase
          .from("assignment_submissions")
          .upsert(
            { user_id: userId, day_number: dayNumber, ...patch, status: "in_progress" },
            { onConflict: "user_id,day_number" }
          );
    if (error) return fail(error.message);

    revalidateProgress();
    return { ok: true };
  } catch (e) {
    return fail(message(e, "Couldn't save the submission."));
  }
}

/**
 * Submits the week's assignment and asks the AI mentor to grade it. The score and feedback are
 * only ever written from a real mentor evaluation; if the mentor can't evaluate the work, the
 * submission stays "submitted" with no score and the reason is shown.
 */
export async function submitForMentorReviewAction(dayNumber: number): Promise<ActionResult> {
  try {
    const { supabase, userId } = await getContext();
    const [{ data: sub, error: subError }, { data: day, error: dayError }] = await Promise.all([
      supabase.from("assignment_submissions").select("*").eq("user_id", userId).eq("day_number", dayNumber).maybeSingle(),
      supabase
        .from("curriculum_days")
        .select("assignment_title, assignment_description, deliverable, completion_criteria")
        .eq("day_number", dayNumber)
        .maybeSingle(),
    ]);
    if (subError) return fail(subError.message);
    if (dayError) return fail(dayError.message);
    if (!day) return fail("This assignment isn't in the curriculum.");
    if (!sub || !(sub.github_url || sub.demo_url || (sub.submission_notes ?? "").trim())) {
      return fail("Add a GitHub link, a demo link or notes about your work first.");
    }

    const { error: submitError } = await supabase
      .from("assignment_submissions")
      .update({ status: "submitted", submitted_at: new Date().toISOString() })
      .eq("id", sub.id);
    if (submitError) return fail(submitError.message);
    revalidateProgress();

    let result;
    try {
      result = await gradeWithMentor({
        dayNumber,
        assignmentTitle: day.assignment_title,
        assignmentDescription: day.assignment_description,
        deliverable: day.deliverable,
        completionCriteria: (day.completion_criteria as string[]) ?? [],
        githubUrl: sub.github_url ?? "",
        demoUrl: sub.demo_url ?? "",
        submissionNotes: sub.submission_notes ?? "",
      });
    } catch (e) {
      if (e instanceof MentorUnavailableError) return fail(`Submitted, but not graded yet: ${e.message}`);
      throw e;
    }

    if (!result.can_evaluate) {
      return fail(
        `Submitted, but the mentor couldn't grade it: ${result.reason_if_not || "it couldn't see your work."} ` +
          "Check that the GitHub repository is public, or paste the key code into your notes, then submit again."
      );
    }

    const { error: gradeError } = await supabase
      .from("assignment_submissions")
      .update({
        score: result.score,
        feedback: formatMentorFeedback(result),
        status: statusForScore(result.score),
        graded_at: new Date().toISOString(),
      })
      .eq("id", sub.id);
    if (gradeError) return fail(gradeError.message);

    revalidateProgress();
    return { ok: true };
  } catch (e) {
    return fail(message(e, "Couldn't submit the assignment."));
  }
}

// ---------- LinkedIn weekly post ----------

export async function saveLinkedInDraftAction(weekNumber: number, draft: string): Promise<ActionResult> {
  try {
    const { supabase, userId } = await getContext();
    const { data: existing, error: readError } = await supabase
      .from("linkedin_posts")
      .select("id, status")
      .eq("user_id", userId)
      .eq("week_number", weekNumber)
      .maybeSingle();
    if (readError) return fail(readError.message);

    const { error } = existing
      ? await supabase
          .from("linkedin_posts")
          .update({ draft_content: draft, status: existing.status === "idea" ? "draft" : existing.status })
          .eq("id", existing.id)
      : await supabase
          .from("linkedin_posts")
          .upsert(
            { user_id: userId, week_number: weekNumber, draft_content: draft, status: "draft" },
            { onConflict: "user_id,week_number" }
          );
    if (error) return fail(error.message);

    revalidateProgress();
    return { ok: true };
  } catch (e) {
    return fail(message(e, "Couldn't save the draft."));
  }
}
