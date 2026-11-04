"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import type { RepoStatus } from "@/lib/github-repos-types";

function revalidateAfterChange() {
  revalidatePath("/github");
}

async function getContext() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  return { supabase, userId: user.id };
}

export async function createRepoAction(repoName: string): Promise<string> {
  if (!repoName.trim()) throw new Error("Give the repository a name.");
  const { supabase, userId } = await getContext();
  const { data, error } = await supabase
    .from("github_repos")
    .insert({ user_id: userId, repo_name: repoName.trim() })
    .select("id")
    .single();
  if (error || !data) throw new Error("Failed to create repository entry.");
  revalidateAfterChange();
  return data.id;
}

export async function deleteRepoAction(id: string) {
  const { supabase, userId } = await getContext();
  await supabase.from("github_repos").delete().eq("id", id).eq("user_id", userId);
  revalidateAfterChange();
}

export type RepoDetailsInput = {
  repoName: string;
  description: string;
  linkedProjectId: string | null;
  repoUrl: string;
  branch: string;
  commitUrl: string;
  prUrl: string;
  deploymentUrl: string;
  readmeComplete: boolean;
  testsComplete: boolean;
  status: RepoStatus;
};

export async function updateRepoDetailsAction(id: string, input: RepoDetailsInput) {
  const { supabase, userId } = await getContext();
  await supabase
    .from("github_repos")
    .update({
      repo_name: input.repoName.trim() || "Untitled Repository",
      description: input.description,
      linked_project_id: input.linkedProjectId,
      repo_url: input.repoUrl,
      branch: input.branch,
      commit_url: input.commitUrl,
      pr_url: input.prUrl,
      deployment_url: input.deploymentUrl,
      readme_complete: input.readmeComplete,
      tests_complete: input.testsComplete,
      status: input.status,
    })
    .eq("id", id)
    .eq("user_id", userId);
  revalidateAfterChange();
}

export async function uploadRepoScreenshotAction(id: string, formData: FormData) {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;

  const { supabase, userId } = await getContext();
  const { data: row } = await supabase
    .from("github_repos")
    .select("screenshot_paths")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  const extension = file.name.split(".").pop() ?? "png";
  const path = `${userId}/repo-${id}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage.from("screenshots").upload(path, file);
  if (uploadError) throw new Error(`Failed to upload screenshot: ${uploadError.message}`);

  const current = (row?.screenshot_paths as string[]) ?? [];
  await supabase
    .from("github_repos")
    .update({ screenshot_paths: [...current, path] })
    .eq("id", id);

  revalidateAfterChange();
}

export async function removeRepoScreenshotAction(id: string, path: string) {
  const { supabase, userId } = await getContext();
  const { data: row } = await supabase
    .from("github_repos")
    .select("screenshot_paths")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  await supabase.storage.from("screenshots").remove([path]);

  const current = (row?.screenshot_paths as string[]) ?? [];
  await supabase
    .from("github_repos")
    .update({ screenshot_paths: current.filter((p) => p !== path) })
    .eq("id", id);

  revalidateAfterChange();
}
