export type RepoStatus = "in_progress" | "complete" | "archived";

export type GithubRepo = {
  id: string;
  repoName: string;
  description: string;
  linkedProjectId: string | null;
  linkedProjectTitle: string | null;
  repoUrl: string;
  branch: string;
  commitUrl: string;
  prUrl: string;
  readmeComplete: boolean;
  testsComplete: boolean;
  deploymentUrl: string;
  screenshotPaths: string[];
  status: RepoStatus;
};

export const REPO_STATUSES: { value: RepoStatus; label: string }[] = [
  { value: "in_progress", label: "In Progress" },
  { value: "complete", label: "Complete" },
  { value: "archived", label: "Archived" },
];
