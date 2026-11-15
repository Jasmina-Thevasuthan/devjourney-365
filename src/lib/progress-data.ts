import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { getDashboardData, type DashboardData } from "@/lib/dashboard-data";
import { getWeekDayRange, getWeekNumber } from "../../curriculum/schema";
import { LINKEDIN_ERAS, type LinkedInEra } from "@/config/linkedin-content-plan";
import { SKILLS_CATALOG, type SkillLevel } from "@/config/skills-catalog";
import type { WeeklyReview } from "@/lib/weekly-review-data";
import type { LinkedInPostStatus } from "@/lib/linkedin-data";
import type { SubmissionStatus } from "@/lib/assignments-data";
import type { ProjectStatus } from "@/lib/projects-types";
import type { DayType, ProgressStatus } from "@/lib/curriculum-data";

export type WeekDay = { dayNumber: number; topic: string; dayType: DayType; status: ProgressStatus; minutes: number };

export type WeeklyAssignment = {
  dayNumber: number;
  topic: string;
  title: string;
  description: string;
  deliverable: string;
  completionCriteria: string[];
  status: SubmissionStatus;
  githubUrl: string;
  demoUrl: string;
  submissionNotes: string;
  score: number | null;
  feedback: string;
  gradedAt: string | null;
};

export type NoteEntry = { dayNumber: number; topic: string; learned: string; difficult: string };

export type ProgressPageData = {
  stats: DashboardData;
  weekNumber: number;
  weekDays: WeekDay[];
  review: WeeklyReview;
  assignment: WeeklyAssignment | null;
  linkedIn: {
    era: LinkedInEra | null;
    status: LinkedInPostStatus;
    savedDraft: string;
    facts: LinkedInFacts;
  };
  projects: { id: string; title: string; status: ProjectStatus; githubUrl: string }[];
  skills: { key: string; name: string; level: SkillLevel }[];
  repos: { id: string; name: string; url: string }[];
  notes: NoteEntry[];
  mentorConfigured: boolean;
};

/** Only things that actually happened — the LinkedIn draft is built from these and nothing else. */
export type LinkedInFacts = {
  weekNumber: number;
  daysCompleted: number;
  totalDaysInWeek: number;
  hoursLogged: number;
  completedTopics: string[];
  assignmentsPassedThisWeek: number;
  assignmentsPassedTotal: number;
};

/** The week's graded piece of work: its assessment day if it has one, otherwise its last project day. */
function pickWeeklyAssignmentDay(days: { day_number: number; day_type: string }[]): number | null {
  const assessment = [...days].reverse().find((d) => d.day_type === "assessment");
  if (assessment) return assessment.day_number;
  const project = [...days].reverse().find((d) => d.day_type === "project");
  return project ? project.day_number : null;
}

export async function getProgressPageData(): Promise<ProgressPageData> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const stats = await getDashboardData();

  const weekNumber = getWeekNumber(stats.currentDayNumber);
  const { startDay, endDay } = getWeekDayRange(weekNumber);

  const [
    { data: weekDayRows },
    { data: progressRows },
    { data: reviewRow },
    { data: submissions },
    { data: postRow },
    { data: projectRows },
    { data: skillRows },
    { data: repoRows },
  ] = await Promise.all([
    supabase
      .from("curriculum_days")
      .select("day_number, topic, day_type, assignment_title, assignment_description, deliverable, completion_criteria")
      .gte("day_number", startDay)
      .lte("day_number", endDay)
      .order("day_number"),
    supabase
      .from("daily_progress")
      .select("day_number, status, actual_minutes, notes, blockers")
      .eq("user_id", user.id),
    supabase.from("weekly_reviews").select("*").eq("user_id", user.id).eq("week_number", weekNumber).maybeSingle(),
    supabase.from("assignment_submissions").select("*").eq("user_id", user.id),
    supabase.from("linkedin_posts").select("*").eq("user_id", user.id).eq("week_number", weekNumber).maybeSingle(),
    supabase.from("projects").select("id, title, status, github_url").eq("user_id", user.id).order("created_at"),
    supabase.from("skill_progress").select("skill_key, level").eq("user_id", user.id),
    supabase.from("github_repos").select("id, repo_name, repo_url").eq("user_id", user.id).order("created_at"),
  ]);

  const progressByDay = new Map((progressRows ?? []).map((p) => [p.day_number, p]));
  const weekDays: WeekDay[] = (weekDayRows ?? []).map((d) => {
    const p = progressByDay.get(d.day_number);
    return {
      dayNumber: d.day_number,
      topic: d.topic,
      dayType: d.day_type as DayType,
      status: (p?.status as ProgressStatus) ?? "not_started",
      minutes: p?.actual_minutes ?? 0,
    };
  });

  const review: WeeklyReview = {
    weekNumber,
    learned: reviewRow?.learned ?? "",
    built: reviewRow?.built ?? "",
    difficult: reviewRow?.difficult ?? "",
    solvedIndependently: reviewRow?.solved_independently ?? "",
    aiHelpedWith: reviewRow?.ai_helped_with ?? "",
    copiedWithoutUnderstanding: reviewRow?.copied_without_understanding ?? "",
    toRevise: reviewRow?.to_revise ?? "",
    nextWeekGoals: reviewRow?.next_week_goals ?? "",
    locked: reviewRow?.locked ?? false,
    lockedAt: reviewRow?.locked_at ?? null,
  };

  const submissionByDay = new Map((submissions ?? []).map((s) => [s.day_number, s]));
  const assignmentDay = pickWeeklyAssignmentDay(weekDayRows ?? []);
  const assignmentRow = (weekDayRows ?? []).find((d) => d.day_number === assignmentDay);
  const sub = assignmentDay ? submissionByDay.get(assignmentDay) : undefined;
  const assignment: WeeklyAssignment | null = assignmentRow
    ? {
        dayNumber: assignmentRow.day_number,
        topic: assignmentRow.topic,
        title: assignmentRow.assignment_title,
        description: assignmentRow.assignment_description,
        deliverable: assignmentRow.deliverable,
        completionCriteria: (assignmentRow.completion_criteria as string[]) ?? [],
        status: (sub?.status as SubmissionStatus) ?? "not_started",
        githubUrl: sub?.github_url ?? "",
        demoUrl: sub?.demo_url ?? "",
        submissionNotes: sub?.submission_notes ?? "",
        score: sub?.score ?? null,
        feedback: sub?.feedback ?? "",
        gradedAt: sub?.graded_at ?? null,
      }
    : null;

  const completedThisWeek = weekDays.filter((d) => d.status === "completed");
  const passed = (submissions ?? []).filter((s) => s.status === "passed");
  const facts: LinkedInFacts = {
    weekNumber,
    daysCompleted: completedThisWeek.length,
    totalDaysInWeek: weekDays.length,
    hoursLogged: Math.round((weekDays.reduce((sum, d) => sum + d.minutes, 0) / 60) * 10) / 10,
    completedTopics: completedThisWeek.map((d) => d.topic),
    assignmentsPassedThisWeek: passed.filter((s) => s.day_number >= startDay && s.day_number <= endDay).length,
    assignmentsPassedTotal: passed.length,
  };

  // Notes come straight from each day's "What did I learn / What was difficult" fields.
  const notesDays = (progressRows ?? []).filter((p) => (p.notes ?? "").trim() || (p.blockers ?? "").trim());
  const topicByDay = new Map<number, string>();
  if (notesDays.length > 0) {
    const { data: topics } = await supabase
      .from("curriculum_days")
      .select("day_number, topic")
      .in(
        "day_number",
        notesDays.map((n) => n.day_number)
      );
    for (const t of topics ?? []) topicByDay.set(t.day_number, t.topic);
  }
  const notes: NoteEntry[] = notesDays
    .map((n) => ({
      dayNumber: n.day_number,
      topic: topicByDay.get(n.day_number) ?? `Day ${n.day_number}`,
      learned: n.notes ?? "",
      difficult: n.blockers ?? "",
    }))
    .sort((a, b) => b.dayNumber - a.dayNumber);

  const levelByKey = new Map((skillRows ?? []).map((s) => [s.skill_key, s.level as SkillLevel]));
  const skills = SKILLS_CATALOG.map((s) => ({ key: s.key, name: s.name, level: levelByKey.get(s.key) ?? "not_started" }))
    .filter((s) => s.level !== "not_started");

  return {
    stats,
    weekNumber,
    weekDays,
    review,
    assignment,
    linkedIn: {
      era: LINKEDIN_ERAS.find((e) => weekNumber >= e.startWeek && weekNumber <= e.endWeek) ?? null,
      status: (postRow?.status as LinkedInPostStatus) ?? "idea",
      savedDraft: postRow?.draft_content ?? "",
      facts,
    },
    projects: (projectRows ?? []).map((p) => ({
      id: p.id,
      title: p.title,
      status: p.status as ProjectStatus,
      githubUrl: p.github_url ?? "",
    })),
    skills,
    repos: (repoRows ?? []).map((r) => ({ id: r.id, name: r.repo_name, url: r.repo_url ?? "" })),
    notes,
    mentorConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
  };
}
