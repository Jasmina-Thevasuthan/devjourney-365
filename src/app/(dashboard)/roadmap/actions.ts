"use server";

import { getCurriculumDay, type CurriculumDayDetail } from "@/lib/curriculum-data";
import { PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";

export type DayDetailResult = { ok: true; day: CurriculumDayDetail | null } | { ok: false; error: string };

/** Loads one day's full lesson when it's opened on the Roadmap, instead of shipping all 365. */
export async function getRoadmapDayAction(dayNumber: number): Promise<DayDetailResult> {
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > PROGRAM_LENGTH_DAYS) {
    return { ok: false, error: "That day doesn't exist." };
  }
  try {
    return { ok: true, day: await getCurriculumDay(dayNumber) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Couldn't load this day." };
  }
}
