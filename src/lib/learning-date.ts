import { differenceInCalendarDays, addDays, format } from "date-fns";

export const DEFAULT_START_DATE = new Date(2026, 10, 28); // November 28, 2026
export const PROGRAM_LENGTH_DAYS = 365;

/** Profiles store start_date as "YYYY-MM-DD"; read it as local midnight, not UTC. */
export function parseStartDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00`);
}

/**
 * Day 1 is the start date itself. Clamped to [1, PROGRAM_LENGTH_DAYS] so the UI
 * stays meaningful before the program starts or after it ends.
 */
export function getCurrentDayNumber(startDate: Date = DEFAULT_START_DATE, today: Date = new Date()): number {
  const raw = differenceInCalendarDays(today, startDate) + 1;
  return Math.min(Math.max(raw, 1), PROGRAM_LENGTH_DAYS);
}

export function getDateForDay(dayNumber: number, startDate: Date = DEFAULT_START_DATE): Date {
  return addDays(startDate, dayNumber - 1);
}

export function formatLearningDate(date: Date): string {
  return format(date, "EEEE, MMMM d, yyyy");
}

export function hasProgramStarted(startDate: Date = DEFAULT_START_DATE, today: Date = new Date()): boolean {
  return differenceInCalendarDays(today, startDate) >= 0;
}
