import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { getWeekDayRange, getWeekNumber, TOTAL_WEEKS } from "../../curriculum/schema";
import { inferAssignmentCategory } from "@/lib/assignment-category";

export type WeekSummary = {
  weekNumber: number;
  startDay: number;
  endDay: number;
  topics: string[];
  /** Topics of days actually marked complete — the only topics safe to claim publicly. */
  completedTopics: string[];
  daysCompleted: number;
  totalDaysInWeek: number;
  totalMinutes: number;
  exercisesCompleted: number;
  assignmentsSubmitted: number;
  assignmentsPassed: number;
  assessmentScore: number | null;
  strongestCategory: { category: string; averageScore: number } | null;
  weakestCategory: { category: string; averageScore: number } | null;
};

type DayRow = { day_number: number; phase_number: number; day_type: string; topic: string };
type ProgressRow = { day_number: number; status: string; actual_minutes: number; completed_exercise_indices: unknown };
type SubmissionRow = { day_number: number; status: string; score: number | null };

function summarizeWeek(
  weekNumber: number,
  days: DayRow[],
  progressRows: ProgressRow[],
  submissions: SubmissionRow[]
): WeekSummary {
  const { startDay, endDay } = getWeekDayRange(weekNumber);

  const topics = days.map((d) => d.topic);
  const completedDayNumbers = new Set(progressRows.filter((p) => p.status === "completed").map((p) => p.day_number));
  const completedTopics = days.filter((d) => completedDayNumbers.has(d.day_number)).map((d) => d.topic);
  const daysCompleted = completedDayNumbers.size;
  const totalMinutes = progressRows.reduce((sum, p) => sum + (p.actual_minutes ?? 0), 0);
  const exercisesCompleted = progressRows.reduce(
    (sum, p) => sum + ((p.completed_exercise_indices as number[]) ?? []).length,
    0
  );

  const submittedOrBetter = submissions.filter((s) => s.status !== "not_started" && s.status !== "in_progress");
  const passed = submissions.filter((s) => s.status === "passed");

  const assessmentDay = days.find((d) => d.day_type === "assessment");
  const assessmentSubmission = assessmentDay
    ? submissions.find((s) => s.day_number === assessmentDay.day_number)
    : undefined;

  const scoresByCategory = new Map<string, number[]>();
  for (const s of submissions) {
    if (s.score === null) continue;
    const day = days.find((d) => d.day_number === s.day_number);
    if (!day) continue;
    const category = inferAssignmentCategory({
      phaseNumber: day.phase_number,
      dayType: day.day_type as "learning" | "practice" | "project" | "review" | "assessment",
      topic: day.topic,
    });
    const list = scoresByCategory.get(category) ?? [];
    list.push(s.score);
    scoresByCategory.set(category, list);
  }
  const categoryAverages = Array.from(scoresByCategory.entries()).map(([category, scores]) => ({
    category,
    averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
  }));
  categoryAverages.sort((a, b) => b.averageScore - a.averageScore);

  return {
    weekNumber,
    startDay,
    endDay,
    topics,
    completedTopics,
    daysCompleted,
    totalDaysInWeek: endDay - startDay + 1,
    totalMinutes,
    exercisesCompleted,
    assignmentsSubmitted: submittedOrBetter.length,
    assignmentsPassed: passed.length,
    assessmentScore: assessmentSubmission?.score ?? null,
    strongestCategory: categoryAverages[0] ?? null,
    weakestCategory: categoryAverages.length > 1 ? categoryAverages[categoryAverages.length - 1] : null,
  };
}

/** Fetches all program data once and computes every week's summary in memory — avoids 52x N+1 queries. */
export async function getAllWeekSummaries(): Promise<WeekSummary[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [{ data: days }, { data: progressRows }, { data: submissions }] = await Promise.all([
    supabase.from("curriculum_days").select("day_number, phase_number, day_type, topic").order("day_number"),
    supabase
      .from("daily_progress")
      .select("day_number, status, actual_minutes, completed_exercise_indices")
      .eq("user_id", user.id),
    supabase.from("assignment_submissions").select("day_number, status, score").eq("user_id", user.id),
  ]);

  const summaries: WeekSummary[] = [];
  for (let week = 1; week <= TOTAL_WEEKS; week++) {
    const { startDay, endDay } = getWeekDayRange(week);
    const weekDays = (days ?? []).filter((d) => d.day_number >= startDay && d.day_number <= endDay);
    const weekProgress = (progressRows ?? []).filter((p) => p.day_number >= startDay && p.day_number <= endDay);
    const weekSubmissions = (submissions ?? []).filter((s) => s.day_number >= startDay && s.day_number <= endDay);
    summaries.push(summarizeWeek(week, weekDays, weekProgress, weekSubmissions));
  }
  return summaries;
}

export async function getWeekSummary(weekNumber: number): Promise<WeekSummary> {
  const all = await getAllWeekSummaries();
  return all[weekNumber - 1] ?? all[0];
}

export function getCurrentWeekNumber(currentDayNumber: number): number {
  return getWeekNumber(currentDayNumber);
}
