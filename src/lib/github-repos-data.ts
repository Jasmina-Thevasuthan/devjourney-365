import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import type { GithubRepo } from "@/lib/github-repos-types";

export async function getGithubRepos(): Promise<GithubRepo[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [{ data: repos }, { data: projects }] = await Promise.all([
    supabase.from("github_repos").select("*").eq("user_id", user.id).order("created_at", { ascending: true }),
    supabase.from("projects").select("id, title").eq("user_id", user.id),
  ]);

  const projectTitleById = new Map(projects?.map((p) => [p.id, p.title]) ?? []);

  return (repos ?? []).map((row) => ({
    id: row.id,
    repoName: row.repo_name,
    description: row.description ?? "",
    linkedProjectId: row.linked_project_id,
    linkedProjectTitle: row.linked_project_id ? (projectTitleById.get(row.linked_project_id) ?? null) : null,
    repoUrl: row.repo_url ?? "",
    branch: row.branch ?? "",
    commitUrl: row.commit_url ?? "",
    prUrl: row.pr_url ?? "",
    readmeComplete: row.readme_complete,
    testsComplete: row.tests_complete,
    deploymentUrl: row.deployment_url ?? "",
    screenshotPaths: (row.screenshot_paths as string[]) ?? [],
    status: row.status as GithubRepo["status"],
  }));
}

export async function getProjectOptions(): Promise<{ id: string; title: string }[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("id, title").eq("user_id", user.id);
  return data ?? [];
}
