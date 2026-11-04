export type Phase = {
  number: number;
  title: string;
  startDay: number;
  endDay: number;
  focus: string;
};

export const PHASES: Phase[] = [
  { number: 1, title: "JavaScript Foundations", startDay: 1, endDay: 30, focus: "Programming fundamentals and problem-solving" },
  { number: 2, title: "Advanced JavaScript & Web Foundations", startDay: 31, endDay: 60, focus: "HTML, CSS, DOM, async JavaScript, Git" },
  { number: 3, title: "TypeScript & React", startDay: 61, endDay: 90, focus: "Typed code and component-based UI" },
  { number: 4, title: "Frontend Product Engineering", startDay: 91, endDay: 120, focus: "Next.js and production-grade frontend apps" },
  { number: 5, title: "Backend Engineering", startDay: 121, endDay: 150, focus: "APIs, authentication, and server architecture" },
  { number: 6, title: "Database & Full-Stack Development", startDay: 151, endDay: 180, focus: "PostgreSQL, Supabase, and full-stack apps" },
  { number: 7, title: "Professional Software Engineering", startDay: 181, endDay: 210, focus: "Testing, CI/CD, Docker, and deployment" },
  { number: 8, title: "Computer Science & System Design", startDay: 211, endDay: 240, focus: "Data structures, algorithms, and scalable systems" },
  { number: 9, title: "AI Engineering Foundations", startDay: 241, endDay: 270, focus: "LLM APIs, prompt engineering, and RAG" },
  { number: 10, title: "AI Agents & Advanced AI Applications", startDay: 271, endDay: 300, focus: "Tool-using agents and AI product design" },
  { number: 11, title: "Startup Discovery & MVP", startDay: 301, endDay: 330, focus: "Finding a problem and shipping an MVP" },
  { number: 12, title: "Launch & Growth", startDay: 331, endDay: 365, focus: "Launching, iterating, and building a portfolio" },
];

export function getPhaseForDay(dayNumber: number): Phase | undefined {
  return PHASES.find((p) => dayNumber >= p.startDay && dayNumber <= p.endDay);
}
