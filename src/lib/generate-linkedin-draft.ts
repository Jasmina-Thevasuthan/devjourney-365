import type { LinkedInEra } from "@/config/linkedin-content-plan";
import type { WeekSummary } from "@/lib/week-summary";

/**
 * Pure, client-safe template fill using only real recorded data — never invents an
 * accomplishment the learner hasn't actually logged.
 */
export function generateLinkedInDraft(era: LinkedInEra, week: WeekSummary): string {
  const hoursLogged = Math.round((week.totalMinutes / 60) * 10) / 10;
  // Only topics from days actually completed — never the week's whole plan.
  const topics = week.completedTopics.length > 0 ? week.completedTopics.join(", ") : "the first lessons of the week";

  return era.template
    .replaceAll("{week}", String(week.weekNumber))
    .replaceAll("{daysCompleted}", String(week.daysCompleted))
    .replaceAll("{totalDays}", String(week.totalDaysInWeek))
    .replaceAll("{hoursLogged}", String(hoursLogged))
    .replaceAll("{topics}", topics)
    .replaceAll("{assignmentsPassed}", String(week.assignmentsPassed))
    .replace("{hashtags}", era.hashtags.join(" "));
}
