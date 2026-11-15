import type { LinkedInEra } from "@/config/linkedin-content-plan";
import type { LinkedInFacts } from "@/lib/progress-data";

/**
 * Builds this week's suggested post from recorded facts only: days actually completed, time
 * actually logged, topics of completed days, assignments actually passed, and the learner's own
 * weekly-review words. Nothing is claimed that isn't in the data; where there's nothing real to
 * say, the draft leaves a clearly marked line for the learner to write themselves.
 */
export function buildWeeklyLinkedInDraft(
  era: LinkedInEra | null,
  facts: LinkedInFacts,
  ownWords: { learned: string; built: string }
): string {
  const lines: string[] = [];
  lines.push(`Week ${facts.weekNumber} of my 365-day developer journey.`);
  lines.push("");

  const progress = [`${facts.daysCompleted}/${facts.totalDaysInWeek} days completed`];
  if (facts.hoursLogged > 0) progress.push(`${facts.hoursLogged}h of focused study logged`);
  lines.push(`This week: ${progress.join(", ")}.`);

  if (facts.completedTopics.length > 0) {
    lines.push("");
    lines.push("What I worked through:");
    for (const topic of facts.completedTopics) lines.push(`• ${topic}`);
  }

  const built = ownWords.built.trim();
  const learned = ownWords.learned.trim();
  if (built || learned) {
    lines.push("");
    if (built) lines.push(`What I built: ${built}`);
    if (learned) lines.push(`What I learned: ${learned}`);
  } else {
    lines.push("");
    lines.push("[Write one honest sentence about what clicked or what was hard this week.]");
  }

  if (facts.assignmentsPassedThisWeek > 0) {
    lines.push("");
    lines.push(
      `Passed ${facts.assignmentsPassedThisWeek} graded ${facts.assignmentsPassedThisWeek === 1 ? "assignment" : "assignments"} this week (${facts.assignmentsPassedTotal} in total).`
    );
  }

  if (era && era.hashtags.length > 0) {
    lines.push("");
    lines.push(era.hashtags.join(" "));
  }
  return lines.join("\n");
}
