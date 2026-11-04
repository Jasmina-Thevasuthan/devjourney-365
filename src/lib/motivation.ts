/**
 * Rule-based, never invented: every message is a direct function of real recorded
 * progress (day number, completed days, streaks). No achievement is implied that
 * hasn't actually happened.
 */
export function getMotivationMessage({
  currentDayNumber,
  daysCompleted,
  currentStreak,
}: {
  currentDayNumber: number;
  daysCompleted: number;
  currentStreak: number;
}): string {
  if (daysCompleted === 0 && currentDayNumber === 1) {
    return "Today is Day 1. Everything starts with showing up — let's go.";
  }
  if (daysCompleted === 0) {
    return `You're on Day ${currentDayNumber} with nothing logged yet. Pick one task and start small today.`;
  }
  if (currentStreak === 0) {
    return `Your streak reset, but ${daysCompleted} completed day${daysCompleted === 1 ? "" : "s"} of real work don't disappear. Start a new streak today.`;
  }
  if (currentStreak < 7) {
    return `${currentStreak}-day streak. Keep it going.`;
  }
  if (currentStreak < 30) {
    return `${currentStreak} days in a row. This is becoming a habit.`;
  }
  return `${currentStreak}-day streak. That's real consistency.`;
}
