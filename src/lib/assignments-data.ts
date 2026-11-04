import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { inferAssignmentCategory, type AssignmentCategory } from "@/lib/assignment-category";

export type SubmissionStatus = "not_started" | "in_progress" | "submitted" | "needs_revision" | "passed";

export type AssignmentListItem = {
  dayNumber: number;
  phaseNumber: number;
  dayType: "learning" | "practice" | "project" | "review" | "assessment";
  difficulty: "beginner" | "intermediate" | "advanced";
  topic: string;
  assignmentTitle: string;
  category: AssignmentCategory;
  status: SubmissionStatus;
  score: number | null;
};

export type AssignmentDetail = AssignmentListItem & {
  assignmentDescription: string;
  deliverable: string;
  completionCriteria: string[];
  githubUrl: string;
  demoUrl: string;
  submissionNotes: string;
  screenshotPaths: string[];
  feedback: string;
  submittedAt: string | null;
  gradedAt: string | null;
};

export type PhaseGateSummary = {
  phaseNumber: number;
  totalDays: number;
  submittedCount: number;
  gradedCount: number;
  averageScore: number | null;
  gateStatus: "not_started" | "in_progress" | "needs_revision" | "passed";
};

/**
 * Fetches full detail for every day up front (same pattern as the Roadmap page): 365 rows of
 * curriculum content is small enough to hand to the client in one shot, which avoids needing
 * a server round-trip just to open a detail panel.
 */
export async function getAssignments(): Promise<AssignmentDetail[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [{ data: days }, { data: submissions }] = await Promise.all([
    supabase.from("curriculum_days").select("*").order("day_number", { ascending: true }),
    supabase.from("assignment_submissions").select("*").eq("user_id", user.id),
  ]);

  const submissionByDay = new Map(submissions?.map((s) => [s.day_number, s]) ?? []);

  return (days ?? []).map((day) => {
    const submission = submissionByDay.get(day.day_number);
    const dayType = day.day_type as AssignmentListItem["dayType"];
    return {
      dayNumber: day.day_number,
      phaseNumber: day.phase_number,
      dayType,
      difficulty: day.difficulty as AssignmentListItem["difficulty"],
      topic: day.topic,
      assignmentTitle: day.assignment_title,
      assignmentDescription: day.assignment_description,
      deliverable: day.deliverable,
      completionCriteria: (day.completion_criteria as string[]) ?? [],
      category: inferAssignmentCategory({ phaseNumber: day.phase_number, dayType, topic: day.topic }),
      status: (submission?.status as SubmissionStatus) ?? "not_started",
      githubUrl: submission?.github_url ?? "",
      demoUrl: submission?.demo_url ?? "",
      submissionNotes: submission?.submission_notes ?? "",
      screenshotPaths: (submission?.screenshot_paths as string[]) ?? [],
      score: submission?.score ?? null,
      feedback: submission?.feedback ?? "",
      submittedAt: submission?.submitted_at ?? null,
      gradedAt: submission?.graded_at ?? null,
    };
  });
}

export function computePhaseGateSummaries(assignments: AssignmentListItem[]): PhaseGateSummary[] {
  const byPhase = new Map<number, AssignmentListItem[]>();
  for (const a of assignments) {
    const list = byPhase.get(a.phaseNumber) ?? [];
    list.push(a);
    byPhase.set(a.phaseNumber, list);
  }

  return Array.from(byPhase.entries())
    .sort(([a], [b]) => a - b)
    .map(([phaseNumber, items]) => {
      const submittedCount = items.filter((i) => i.status !== "not_started" && i.status !== "in_progress").length;
      const graded = items.filter((i) => i.score !== null);
      const averageScore =
        graded.length > 0 ? Math.round(graded.reduce((sum, i) => sum + (i.score ?? 0), 0) / graded.length) : null;

      let gateStatus: PhaseGateSummary["gateStatus"] = "not_started";
      if (graded.length > 0 && averageScore !== null) {
        gateStatus = averageScore >= 70 ? "passed" : "needs_revision";
      } else if (items.some((i) => i.status !== "not_started")) {
        gateStatus = "in_progress";
      }

      return {
        phaseNumber,
        totalDays: items.length,
        submittedCount,
        gradedCount: graded.length,
        averageScore,
        gateStatus,
      };
    });
}
