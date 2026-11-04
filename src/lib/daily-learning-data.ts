import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import type { Resource } from "../../curriculum/schema";
import { PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";

export type ProgressStatus = "not_started" | "in_progress" | "completed";

export type DailyLearningDay = {
  dayNumber: number;
  phaseNumber: number;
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
  resources: Resource[];
  completionCriteria: string[];
  selfAssessmentQuestions: string[];
};

export type DailyLearningProgress = {
  status: ProgressStatus;
  actualMinutes: number;
  confidenceRating: number | null;
  notes: string;
  blockers: string;
  githubUrl: string;
  completedTaskIndices: number[];
  completedExerciseIndices: number[];
  screenshotPaths: string[];
  completedAt: string | null;
};

export type ActiveSession = {
  id: string;
  startedAt: string;
} | null;

export type DailyLearningData = {
  day: DailyLearningDay | null;
  progress: DailyLearningProgress;
  activeSession: ActiveSession;
  hasPrevDay: boolean;
  hasNextDay: boolean;
};

const DEFAULT_PROGRESS: DailyLearningProgress = {
  status: "not_started",
  actualMinutes: 0,
  confidenceRating: null,
  notes: "",
  blockers: "",
  githubUrl: "",
  completedTaskIndices: [],
  completedExerciseIndices: [],
  screenshotPaths: [],
  completedAt: null,
};

export async function getDailyLearningData(dayNumber: number): Promise<DailyLearningData> {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [{ data: dayRow }, { data: progressRow }, { data: sessionRows }] = await Promise.all([
    supabase.from("curriculum_days").select("*").eq("day_number", dayNumber).maybeSingle(),
    supabase
      .from("daily_progress")
      .select("*")
      .eq("user_id", user.id)
      .eq("day_number", dayNumber)
      .maybeSingle(),
    supabase
      .from("learning_sessions")
      .select("id, started_at, ended_at")
      .eq("user_id", user.id)
      .eq("day_number", dayNumber)
      .is("ended_at", null),
  ]);

  const day: DailyLearningDay | null = dayRow
    ? {
        dayNumber: dayRow.day_number,
        phaseNumber: dayRow.phase_number,
        dayType: dayRow.day_type as DailyLearningDay["dayType"],
        topic: dayRow.topic,
        subtopic: dayRow.subtopic,
        objectives: (dayRow.objectives as string[]) ?? [],
        concepts: (dayRow.concepts as string[]) ?? [],
        tasks: (dayRow.tasks as string[]) ?? [],
        exercises: (dayRow.exercises as string[]) ?? [],
        assignmentTitle: dayRow.assignment_title,
        assignmentDescription: dayRow.assignment_description,
        deliverable: dayRow.deliverable,
        estimatedMinutes: dayRow.estimated_minutes,
        difficulty: dayRow.difficulty as DailyLearningDay["difficulty"],
        resources: (dayRow.resources as Resource[]) ?? [],
        completionCriteria: (dayRow.completion_criteria as string[]) ?? [],
        selfAssessmentQuestions: (dayRow.self_assessment_questions as string[]) ?? [],
      }
    : null;

  const progress: DailyLearningProgress = progressRow
    ? {
        status: progressRow.status as ProgressStatus,
        actualMinutes: progressRow.actual_minutes,
        confidenceRating: progressRow.confidence_rating,
        notes: progressRow.notes ?? "",
        blockers: progressRow.blockers ?? "",
        githubUrl: progressRow.github_url ?? "",
        completedTaskIndices: (progressRow.completed_task_indices as number[]) ?? [],
        completedExerciseIndices: (progressRow.completed_exercise_indices as number[]) ?? [],
        screenshotPaths: (progressRow.screenshot_paths as string[]) ?? [],
        completedAt: progressRow.completed_at,
      }
    : DEFAULT_PROGRESS;

  const active = sessionRows?.[0];

  return {
    day,
    progress,
    activeSession: active ? { id: active.id, startedAt: active.started_at } : null,
    hasPrevDay: dayNumber > 1,
    hasNextDay: dayNumber < PROGRAM_LENGTH_DAYS,
  };
}
