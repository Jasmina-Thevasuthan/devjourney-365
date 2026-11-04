export type LinkedInEra = {
  startWeek: number;
  endWeek: number;
  name: string;
  titlePattern: string; // {week} placeholder
  angle: string;
  uploadIdea: string;
  achievementHighlight: string;
  hashtags: string[];
  template: string; // supports {week} {daysCompleted} {totalDays} {hoursLogged} {topics} {assignmentsPassed}
};

export const LINKEDIN_ERAS: LinkedInEra[] = [
  {
    startWeek: 1,
    endWeek: 4,
    name: "Starting the Journey",
    titlePattern: "Week {week}: Starting My 365-Day Developer Journey",
    angle: "Share why you're doing this challenge and what you actually built this week — no polish needed yet.",
    uploadIdea: "A screenshot of your terminal output or your first working program.",
    achievementHighlight: "the first real JavaScript programs and the start of a public build-in-the-open habit",
    hashtags: ["#100DaysOfCode", "#LearnToCode", "#JavaScript", "#BuildInPublic", "#CodeNewbie"],
    template:
      "Week {week} of my 365-day developer journey is done.\n\n" +
      "This week I logged {hoursLogged}h across {daysCompleted}/{totalDays} days, working through: {topics}.\n\n" +
      "{assignmentsPassed} assignment(s) passed so far. Still early, but it's real progress — one honest day at a time.\n\n" +
      "{hashtags}",
  },
  {
    startWeek: 5,
    endWeek: 12,
    name: "JavaScript Deep Dive",
    titlePattern: "Week {week}: Leveling Up My JavaScript Fundamentals",
    angle: "Highlight a specific concept that clicked this week, or a bug you actually debugged yourself.",
    uploadIdea: "A before/after code snippet, or a short demo GIF of a small project.",
    achievementHighlight: "stronger core JavaScript and problem-solving skills",
    hashtags: ["#100DaysOfCode", "#JavaScript", "#WebDevelopment", "#BuildInPublic", "#CodeNewbie"],
    template:
      "Week {week} update on my developer journey.\n\n" +
      "This week's focus: {topics}.\n\n" +
      "{daysCompleted}/{totalDays} days completed, {hoursLogged}h logged, {assignmentsPassed} assignment(s) passed.\n\n" +
      "Debugging my own mistakes is teaching me more than any tutorial did.\n\n" +
      "{hashtags}",
  },
  {
    startWeek: 13,
    endWeek: 24,
    name: "React & TypeScript",
    titlePattern: "Week {week}: Building with React and TypeScript",
    angle: "Show a UI component or feature you built, and something TypeScript caught before it became a bug.",
    uploadIdea: "A screen recording or screenshot of the UI you built this week.",
    achievementHighlight: "typed, component-based frontend development skills",
    hashtags: ["#100DaysOfCode", "#React", "#TypeScript", "#Frontend", "#BuildInPublic"],
    template:
      "Week {week}: still deep in React and TypeScript.\n\n" +
      "Covered: {topics}.\n\n" +
      "{daysCompleted}/{totalDays} days completed, {hoursLogged}h logged, {assignmentsPassed} assignment(s) passed.\n\n" +
      "Typed props and typed state are changing how I think about UI bugs before they happen.\n\n" +
      "{hashtags}",
  },
  {
    startWeek: 25,
    endWeek: 36,
    name: "Full-Stack & Backend",
    titlePattern: "Week {week}: Going Full-Stack — APIs, Databases, and Deployment",
    angle: "Explain a backend decision, a database tradeoff, or a deployment milestone — real engineering, not magic.",
    uploadIdea: "An API response screenshot, a schema diagram, or a link to something actually deployed.",
    achievementHighlight: "real backend and full-stack engineering experience",
    hashtags: ["#100DaysOfCode", "#BackendDevelopment", "#FullStack", "#PostgreSQL", "#BuildInPublic"],
    template:
      "Week {week}: full-stack progress.\n\n" +
      "This week: {topics}.\n\n" +
      "{daysCompleted}/{totalDays} days completed, {hoursLogged}h logged, {assignmentsPassed} assignment(s) passed.\n\n" +
      "Connecting a real database and a real API together finally makes this feel like an actual application, not an exercise.\n\n" +
      "{hashtags}",
  },
  {
    startWeek: 37,
    endWeek: 44,
    name: "AI Engineering",
    titlePattern: "Week {week}: Building with AI — LLMs, RAG, and Agents",
    angle: "Share an AI feature you built and one surprising thing you learned about how LLMs actually behave.",
    uploadIdea: "A short demo of your AI assistant answering a real question correctly (or getting it wrong — that's honest too).",
    achievementHighlight: "hands-on AI engineering skills beyond just using a chatbot",
    hashtags: ["#100DaysOfCode", "#AIEngineering", "#LLM", "#BuildInPublic", "#RAG"],
    template:
      "Week {week}: building with AI, not just using it.\n\n" +
      "This week: {topics}.\n\n" +
      "{daysCompleted}/{totalDays} days completed, {hoursLogged}h logged, {assignmentsPassed} assignment(s) passed.\n\n" +
      "Learning where LLMs are genuinely useful — and where they confidently make things up — has been the real lesson.\n\n" +
      "{hashtags}",
  },
  {
    startWeek: 45,
    endWeek: 52,
    name: "Startup & Launch",
    titlePattern: "Week {week}: From Idea to Shipped Product",
    angle: "Talk about the real problem you're solving, who you talked to, and what you actually shipped.",
    uploadIdea: "Your landing page, a product demo, or a takeaway from a real customer conversation.",
    achievementHighlight: "an MVP built, launched, and iterated on based on real feedback",
    hashtags: ["#100DaysOfCode", "#BuildInPublic", "#IndieHacker", "#MVP", "#StartupJourney"],
    template:
      "Week {week}: closing out a full year of daily learning.\n\n" +
      "This week: {topics}.\n\n" +
      "{daysCompleted}/{totalDays} days completed, {hoursLogged}h logged, {assignmentsPassed} assignment(s) passed.\n\n" +
      "This isn't a tutorial project anymore — it's a real product, shaped by real feedback.\n\n" +
      "{hashtags}",
  },
];

export function getLinkedInEraForWeek(week: number): LinkedInEra {
  return LINKEDIN_ERAS.find((e) => week >= e.startWeek && week <= e.endWeek) ?? LINKEDIN_ERAS[0];
}
