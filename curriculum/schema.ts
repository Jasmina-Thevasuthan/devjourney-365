import { z } from "zod";

export const DAY_TYPES = ["learning", "practice", "project", "review", "assessment"] as const;
export const DifficultyEnum = z.enum(["beginner", "intermediate", "advanced"]);
export const DayTypeEnum = z.enum(DAY_TYPES);

export const ResourceSchema = z.object({
  title: z.string().min(1),
  type: z.enum(["article", "video", "docs", "interactive", "book"]),
  url: z.string().url().optional(),
});

export const CurriculumDaySchema = z.object({
  dayNumber: z.number().int().min(1).max(365),
  dayType: DayTypeEnum,
  topic: z.string().min(1),
  subtopic: z.string().min(1).optional(),
  objectives: z.array(z.string().min(1)).min(1),
  concepts: z.array(z.string().min(1)).min(1),
  tasks: z.array(z.string().min(1)).min(1),
  exercises: z.array(z.string().min(1)).min(1),
  assignmentTitle: z.string().min(1),
  assignmentDescription: z.string().min(1),
  deliverable: z.string().min(1),
  estimatedMinutes: z.number().int().min(30),
  difficulty: DifficultyEnum,
  prerequisites: z.array(z.string()).default([]),
  resources: z.array(ResourceSchema).default([]),
  completionCriteria: z.array(z.string().min(1)).min(1),
  selfAssessmentQuestions: z.array(z.string().min(1)).min(1),
});

export const CurriculumPhaseFileSchema = z.object({
  phaseNumber: z.number().int().min(1).max(12),
  title: z.string().min(1),
  focus: z.string().min(1),
  startDay: z.number().int().min(1),
  endDay: z.number().int().min(1),
  days: z.array(CurriculumDaySchema),
});

export type CurriculumDay = z.infer<typeof CurriculumDaySchema>;
export type CurriculumPhaseFile = z.infer<typeof CurriculumPhaseFileSchema>;
export type Resource = z.infer<typeof ResourceSchema>;

export const TOTAL_WEEKS = 52;

// 365 = 52*7 + 1, so day 365 is folded into week 52 (making it an 8-day finale week)
// rather than spawning a lonely 53rd week — the program is specified as 52 weeks throughout
// (Weekly Reviews, LinkedIn Studio), so this keeps every part of the app consistent.
export function getWeekNumber(dayNumber: number): number {
  return Math.min(Math.ceil(dayNumber / 7), TOTAL_WEEKS);
}

export function getWeekDayRange(weekNumber: number): { startDay: number; endDay: number } {
  const startDay = (weekNumber - 1) * 7 + 1;
  const endDay = weekNumber === TOTAL_WEEKS ? 365 : weekNumber * 7;
  return { startDay, endDay };
}
