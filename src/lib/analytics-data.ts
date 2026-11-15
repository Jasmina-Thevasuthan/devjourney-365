import "server-only";
import { format, differenceInCalendarMonths, startOfMonth } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { getAllWeekSummaries, getCurrentWeekNumber } from "@/lib/week-summary";
import { inferAssignmentCategory } from "@/lib/assignment-category";
import { SKILLS_CATALOG } from "@/config/skills-catalog";
import { getCurrentDayNumber, getDateForDay } from "@/lib/learning-date";
import { getLearnerStartDate } from "@/lib/profile-data";
import type { BarDatum } from "@/components/analytics/simple-bar-chart";

export type AnalyticsData = {
  dailyHours: BarDatum[];
  weeklyHours: BarDatum[];
  monthlyHours: BarDatum[];
  skillLevelCounts: BarDatum[];
  assignmentCategoryPerformance: BarDatum[];
  assessmentScores: BarDatum[];
  projectStatusCounts: BarDatum[];
  linkedIn: { publishedCount: number; weeksElapsed: number };
};

export async function getAnalyticsData(): Promise<AnalyticsData> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const startDate = await getLearnerStartDate();
  const currentDayNumber = getCurrentDayNumber(startDate);
  const currentWeekNumber = getCurrentWeekNumber(currentDayNumber);

  const [{ data: progressRows }, { data: skillRows }, { data: submissions }, { data: days }, { data: projects }, { data: linkedInPosts }] =
    await Promise.all([
      supabase
        .from("daily_progress")
        .select("day_number, actual_minutes")
        .eq("user_id", user.id)
        .order("day_number", { ascending: true }),
      supabase.from("skill_progress").select("level").eq("user_id", user.id),
      supabase.from("assignment_submissions").select("day_number, score").eq("user_id", user.id).not("score", "is", null),
      supabase.from("curriculum_days").select("day_number, phase_number, day_type, topic"),
      supabase.from("projects").select("status").eq("user_id", user.id),
      supabase.from("linkedin_posts").select("status").eq("user_id", user.id),
    ]);

  // Daily hours: last 30 elapsed program days.
  const minutesByDay = new Map((progressRows ?? []).map((p) => [p.day_number, p.actual_minutes]));
  const dailyHours: BarDatum[] = [];
  const startDay = Math.max(1, currentDayNumber - 29);
  for (let day = startDay; day <= currentDayNumber; day++) {
    dailyHours.push({
      label: format(getDateForDay(day, startDate), "MMM d"),
      value: Math.round(((minutesByDay.get(day) ?? 0) / 60) * 10) / 10,
    });
  }

  // Weekly hours: weeks elapsed so far.
  const allWeeks = await getAllWeekSummaries();
  const weeklyHours: BarDatum[] = allWeeks
    .filter((w) => w.weekNumber <= currentWeekNumber)
    .map((w) => ({
      label: `W${w.weekNumber}`,
      value: Math.round((w.totalMinutes / 60) * 10) / 10,
      highlight: w.weekNumber === currentWeekNumber,
    }));

  // Monthly hours: real calendar months since start date.
  const monthsElapsed = differenceInCalendarMonths(getDateForDay(currentDayNumber, startDate), startDate) + 1;
  const monthlyMinutes = new Map<number, number>();
  for (const p of progressRows ?? []) {
    const date = getDateForDay(p.day_number, startDate);
    const monthIndex = differenceInCalendarMonths(date, startDate);
    monthlyMinutes.set(monthIndex, (monthlyMinutes.get(monthIndex) ?? 0) + (p.actual_minutes ?? 0));
  }
  const monthlyHours: BarDatum[] = [];
  const startMonth = startOfMonth(startDate);
  for (let m = 0; m < monthsElapsed; m++) {
    monthlyHours.push({
      label: format(new Date(startMonth.getFullYear(), startMonth.getMonth() + m, 1), "MMM yyyy"),
      value: Math.round(((monthlyMinutes.get(m) ?? 0) / 60) * 10) / 10,
    });
  }

  // Skills progress: count per level.
  const levelOrder = ["not_started", "learning", "practicing", "competent", "proficient", "mastered"];
  const levelLabels: Record<string, string> = {
    not_started: "Not Started",
    learning: "Learning",
    practicing: "Practicing",
    competent: "Competent",
    proficient: "Proficient",
    mastered: "Mastered",
  };
  const levelCounts = new Map<string, number>();
  for (const row of skillRows ?? []) {
    levelCounts.set(row.level, (levelCounts.get(row.level) ?? 0) + 1);
  }
  // Skills with no row yet are implicitly "not started" (same default the Skills page uses) —
  // without this, the chart would undercount "Not Started" by however many skills the
  // learner hasn't touched at all.
  const trackedCount = skillRows?.length ?? 0;
  levelCounts.set("not_started", (levelCounts.get("not_started") ?? 0) + (SKILLS_CATALOG.length - trackedCount));
  const skillLevelCounts: BarDatum[] = levelOrder.map((level) => ({
    label: levelLabels[level],
    value: levelCounts.get(level) ?? 0,
    highlight: level === "mastered",
  }));

  // Assignment performance: average score per category.
  const daysByNumber = new Map((days ?? []).map((d) => [d.day_number, d]));
  const scoresByCategory = new Map<string, number[]>();
  for (const s of submissions ?? []) {
    const day = daysByNumber.get(s.day_number);
    if (!day || s.score === null) continue;
    const category = inferAssignmentCategory({
      phaseNumber: day.phase_number,
      dayType: day.day_type as "learning" | "practice" | "project" | "review" | "assessment",
      topic: day.topic,
    });
    const list = scoresByCategory.get(category) ?? [];
    list.push(s.score);
    scoresByCategory.set(category, list);
  }
  const assignmentCategoryPerformance: BarDatum[] = Array.from(scoresByCategory.entries())
    .map(([category, scores]) => ({
      label: category,
      value: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    }))
    .sort((a, b) => b.value - a.value);

  // Assessment scores over time.
  const assessmentDayNumbers = new Set((days ?? []).filter((d) => d.day_type === "assessment").map((d) => d.day_number));
  const assessmentScores: BarDatum[] = (submissions ?? [])
    .filter((s) => assessmentDayNumbers.has(s.day_number) && s.score !== null)
    .sort((a, b) => a.day_number - b.day_number)
    .map((s) => ({ label: `Day ${s.day_number}`, value: s.score as number, highlight: (s.score as number) >= 70 }));

  // Project status counts.
  const statusLabels: Record<string, string> = {
    idea: "Idea",
    planning: "Planning",
    design: "Design",
    development: "Development",
    testing: "Testing",
    deployment: "Deployment",
    completed: "Completed",
  };
  const statusCounts = new Map<string, number>();
  for (const p of projects ?? []) {
    statusCounts.set(p.status, (statusCounts.get(p.status) ?? 0) + 1);
  }
  const projectStatusCounts: BarDatum[] = Object.entries(statusLabels)
    .map(([key, label]) => ({ label, value: statusCounts.get(key) ?? 0, highlight: key === "completed" }))
    .filter((d) => d.value > 0);

  const publishedCount = (linkedInPosts ?? []).filter((p) => p.status === "published").length;

  return {
    dailyHours,
    weeklyHours,
    monthlyHours,
    skillLevelCounts,
    assignmentCategoryPerformance,
    assessmentScores,
    projectStatusCounts,
    linkedIn: { publishedCount, weeksElapsed: currentWeekNumber },
  };
}
