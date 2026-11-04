export const ASSIGNMENT_CATEGORIES = [
  "Coding Exercises",
  "Debugging",
  "Algorithms",
  "Mini Projects",
  "Feature Implementation",
  "Code Review",
  "Architecture",
  "AI Development",
  "Startup Exercises",
] as const;

export type AssignmentCategory = (typeof ASSIGNMENT_CATEGORIES)[number];

/**
 * Curriculum days don't store a category — it's fully derivable from phase/day-type/topic,
 * so computing it here avoids duplicating (and risking drift from) the 365 already-authored
 * day records.
 */
export function inferAssignmentCategory(params: {
  phaseNumber: number;
  dayType: "learning" | "practice" | "project" | "review" | "assessment";
  topic: string;
}): AssignmentCategory {
  const { phaseNumber, dayType, topic } = params;
  const topicLower = topic.toLowerCase();

  if (topicLower.includes("debug")) return "Debugging";
  if (phaseNumber === 11 || phaseNumber === 12) return "Startup Exercises";
  if (phaseNumber === 9 || phaseNumber === 10) return "AI Development";
  if (phaseNumber === 8) {
    return topicLower.includes("system design") || topicLower.includes("architecture")
      ? "Architecture"
      : "Algorithms";
  }
  if (dayType === "review") return "Code Review";
  if (dayType === "project") {
    return phaseNumber >= 3 ? "Feature Implementation" : "Mini Projects";
  }
  return "Coding Exercises";
}
