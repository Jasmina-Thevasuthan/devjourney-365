import "server-only";
import { createAdminClient, DEMO_USER_ID } from "@/lib/supabase/admin";
import type { Project, ProjectTask, ProjectMilestone } from "@/lib/projects-types";

export type { Project, ProjectStatus, ProjectTask, ProjectMilestone } from "@/lib/projects-types";

export async function getProjects(): Promise<Project[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", DEMO_USER_ID)
    .order("created_at", { ascending: true });

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    problemStatement: row.problem_statement ?? "",
    targetUsers: row.target_users ?? "",
    features: (row.features as string[]) ?? [],
    techStack: (row.tech_stack as string[]) ?? [],
    requirements: (row.requirements as string[]) ?? [],
    tasks: (row.tasks as ProjectTask[]) ?? [],
    milestones: (row.milestones as ProjectMilestone[]) ?? [],
    githubUrl: row.github_url ?? "",
    demoUrl: row.demo_url ?? "",
    screenshotPaths: (row.screenshot_paths as string[]) ?? [],
    status: row.status as Project["status"],
    linkedDayNumber: row.linked_day_number,
    startDate: row.start_date,
    targetCompletionDate: row.target_completion_date,
  }));
}
