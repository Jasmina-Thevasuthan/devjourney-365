export type ProjectStatus = "idea" | "planning" | "design" | "development" | "testing" | "deployment" | "completed";

export type ProjectTask = { text: string; completed: boolean };
export type ProjectMilestone = { text: string; targetDate: string | null; completed: boolean };

export type Project = {
  id: string;
  title: string;
  description: string;
  problemStatement: string;
  targetUsers: string;
  features: string[];
  techStack: string[];
  requirements: string[];
  tasks: ProjectTask[];
  milestones: ProjectMilestone[];
  githubUrl: string;
  demoUrl: string;
  screenshotPaths: string[];
  status: ProjectStatus;
  linkedDayNumber: number | null;
  startDate: string | null;
  targetCompletionDate: string | null;
};

export const PROJECT_STATUSES: { value: ProjectStatus; label: string }[] = [
  { value: "idea", label: "Idea" },
  { value: "planning", label: "Planning" },
  { value: "design", label: "Design" },
  { value: "development", label: "Development" },
  { value: "testing", label: "Testing" },
  { value: "deployment", label: "Deployment" },
  { value: "completed", label: "Completed" },
];
