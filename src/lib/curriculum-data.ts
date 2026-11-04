import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { getWeekNumber } from "../../curriculum/schema";
import type { Resource } from "../../curriculum/schema";

export type ProgressStatus = "not_started" | "in_progress" | "completed";

export type CurriculumDayDetail = {
  dayNumber: number;
  phaseNumber: number;
  weekNumber: number;
  dayType: "learning" | "practice" | "project" | "review" | "assessment";
  topic: string;
  subtopic: string | null;
  objectives: string[];
  concepts: string[];
  tasks: string[];
  exercises: string[];
  assignmentTitle: string;
  assignmentDescription: string;
  deliverable: string;
  estimatedMinutes: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  prerequisites: string[];
  resources: Resource[];
  completionCriteria: string[];
  selfAssessmentQuestions: string[];
  progressStatus: ProgressStatus;
};

export async function getCurriculumDays(): Promise<CurriculumDayDetail[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [{ data: days }, { data: progressRows }] = await Promise.all([
    supabase.from("curriculum_days").select("*").order("day_number", { ascending: true }),
    supabase.from("daily_progress").select("day_number, status").eq("user_id", user.id),
  ]);

  const progressByDay = new Map(progressRows?.map((row) => [row.day_number, row.status as ProgressStatus]) ?? []);

  return (days ?? []).map((day) => ({
    dayNumber: day.day_number,
    phaseNumber: day.phase_number,
    weekNumber: getWeekNumber(day.day_number),
    dayType: day.day_type as CurriculumDayDetail["dayType"],
    topic: day.topic,
    subtopic: day.subtopic,
    objectives: (day.objectives as string[]) ?? [],
    concepts: (day.concepts as string[]) ?? [],
    tasks: (day.tasks as string[]) ?? [],
    exercises: (day.exercises as string[]) ?? [],
    assignmentTitle: day.assignment_title,
    assignmentDescription: day.assignment_description,
    deliverable: day.deliverable,
    estimatedMinutes: day.estimated_minutes,
    difficulty: day.difficulty as CurriculumDayDetail["difficulty"],
    prerequisites: (day.prerequisites as string[]) ?? [],
    resources: (day.resources as Resource[]) ?? [],
    completionCriteria: (day.completion_criteria as string[]) ?? [],
    selfAssessmentQuestions: (day.self_assessment_questions as string[]) ?? [],
    progressStatus: progressByDay.get(day.day_number) ?? "not_started",
  }));
}
