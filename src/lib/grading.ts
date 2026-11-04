export type GradeBand = "Excellent" | "Strong" | "Acceptable" | "Needs Revision";

export function getGradeBand(score: number): GradeBand {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Strong";
  if (score >= 70) return "Acceptable";
  return "Needs Revision";
}

export function statusForScore(score: number): "passed" | "needs_revision" {
  return score >= 70 ? "passed" : "needs_revision";
}

export const GRADE_BAND_CLASSES: Record<GradeBand, string> = {
  Excellent: "text-success border-success/40",
  Strong: "text-success border-success/40",
  Acceptable: "text-warning border-warning/40",
  "Needs Revision": "text-destructive border-destructive/40",
};
