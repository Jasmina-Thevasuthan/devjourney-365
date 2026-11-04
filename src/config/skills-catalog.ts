export type SkillCategory = "JavaScript" | "Frontend" | "Backend" | "Engineering" | "AI" | "Startup";

export type SkillDefinition = {
  key: string;
  name: string;
  category: SkillCategory;
};

const DEFINE = (category: SkillCategory, names: string[]): SkillDefinition[] =>
  names.map((name) => ({
    key: `${category.toLowerCase()}:${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name,
    category,
  }));

export const SKILLS_CATALOG: SkillDefinition[] = [
  ...DEFINE("JavaScript", ["Variables", "Functions", "Arrays", "Objects", "Async JavaScript", "DOM", "Debugging"]),
  ...DEFINE("Frontend", ["HTML", "CSS", "React", "TypeScript", "Next.js", "Responsive Design"]),
  ...DEFINE("Backend", ["Node.js", "REST APIs", "Authentication", "SQL", "PostgreSQL", "Database Design"]),
  ...DEFINE("Engineering", ["Git", "Testing", "Playwright", "Docker", "CI/CD", "Deployment", "Debugging"]),
  ...DEFINE("AI", ["LLM APIs", "Prompt Engineering", "Embeddings", "RAG", "Tool Calling", "AI Agents", "AI Evaluation"]),
  ...DEFINE("Startup", ["Problem Discovery", "Product Design", "MVP Development", "User Research", "Product Launch"]),
];

export const SKILL_CATEGORIES: SkillCategory[] = ["JavaScript", "Frontend", "Backend", "Engineering", "AI", "Startup"];

export const SKILL_LEVELS = ["not_started", "learning", "practicing", "competent", "proficient", "mastered"] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export const SKILL_LEVEL_LABELS: Record<SkillLevel, string> = {
  not_started: "Not Started",
  learning: "Learning",
  practicing: "Practicing",
  competent: "Competent",
  proficient: "Proficient",
  mastered: "Mastered",
};
