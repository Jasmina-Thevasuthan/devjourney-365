"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient, DEMO_USER_ID } from "@/lib/supabase/admin";
import type { ProjectStatus, ProjectTask, ProjectMilestone } from "@/lib/projects-types";

function revalidateAfterChange() {
  revalidatePath("/projects");
}

function linesToArray(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

async function getProject(id: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .eq("user_id", DEMO_USER_ID)
    .single();
  if (error || !data) throw new Error("Project not found.");
  return data;
}

export async function createProjectAction(title: string): Promise<string> {
  if (!title.trim()) throw new Error("Give the project a title.");
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("projects")
    .insert({ user_id: DEMO_USER_ID, title: title.trim() })
    .select("id")
    .single();
  if (error || !data) throw new Error("Failed to create project.");
  revalidateAfterChange();
  return data.id;
}

export async function deleteProjectAction(id: string) {
  const supabase = createAdminClient();
  await supabase.from("projects").delete().eq("id", id).eq("user_id", DEMO_USER_ID);
  revalidateAfterChange();
}

export async function updateProjectStatusAction(id: string, status: ProjectStatus) {
  const supabase = createAdminClient();
  await supabase.from("projects").update({ status }).eq("id", id).eq("user_id", DEMO_USER_ID);
  revalidateAfterChange();
}

export type ProjectDetailsInput = {
  title: string;
  description: string;
  problemStatement: string;
  targetUsers: string;
  featuresText: string;
  techStackText: string;
  requirementsText: string;
  githubUrl: string;
  demoUrl: string;
  linkedDayNumber: number | null;
  startDate: string | null;
  targetCompletionDate: string | null;
};

export async function updateProjectDetailsAction(id: string, input: ProjectDetailsInput) {
  const supabase = createAdminClient();
  await supabase
    .from("projects")
    .update({
      title: input.title.trim() || "Untitled Project",
      description: input.description,
      problem_statement: input.problemStatement,
      target_users: input.targetUsers,
      features: linesToArray(input.featuresText),
      tech_stack: linesToArray(input.techStackText),
      requirements: linesToArray(input.requirementsText),
      github_url: input.githubUrl,
      demo_url: input.demoUrl,
      linked_day_number: input.linkedDayNumber,
      start_date: input.startDate,
      target_completion_date: input.targetCompletionDate,
    })
    .eq("id", id)
    .eq("user_id", DEMO_USER_ID);
  revalidateAfterChange();
}

export async function addProjectTaskAction(id: string, text: string) {
  if (!text.trim()) return;
  const row = await getProject(id);
  const tasks = ((row.tasks as ProjectTask[]) ?? []).concat({ text: text.trim(), completed: false });
  const supabase = createAdminClient();
  await supabase.from("projects").update({ tasks }).eq("id", id);
  revalidateAfterChange();
}

export async function toggleProjectTaskAction(id: string, index: number) {
  const row = await getProject(id);
  const tasks = [...((row.tasks as ProjectTask[]) ?? [])];
  if (!tasks[index]) return;
  tasks[index] = { ...tasks[index], completed: !tasks[index].completed };
  const supabase = createAdminClient();
  await supabase.from("projects").update({ tasks }).eq("id", id);
  revalidateAfterChange();
}

export async function removeProjectTaskAction(id: string, index: number) {
  const row = await getProject(id);
  const tasks = ((row.tasks as ProjectTask[]) ?? []).filter((_, i) => i !== index);
  const supabase = createAdminClient();
  await supabase.from("projects").update({ tasks }).eq("id", id);
  revalidateAfterChange();
}

export async function addProjectMilestoneAction(id: string, text: string, targetDate: string | null) {
  if (!text.trim()) return;
  const row = await getProject(id);
  const milestones = ((row.milestones as ProjectMilestone[]) ?? []).concat({
    text: text.trim(),
    targetDate,
    completed: false,
  });
  const supabase = createAdminClient();
  await supabase.from("projects").update({ milestones }).eq("id", id);
  revalidateAfterChange();
}

export async function toggleProjectMilestoneAction(id: string, index: number) {
  const row = await getProject(id);
  const milestones = [...((row.milestones as ProjectMilestone[]) ?? [])];
  if (!milestones[index]) return;
  milestones[index] = { ...milestones[index], completed: !milestones[index].completed };
  const supabase = createAdminClient();
  await supabase.from("projects").update({ milestones }).eq("id", id);
  revalidateAfterChange();
}

export async function removeProjectMilestoneAction(id: string, index: number) {
  const row = await getProject(id);
  const milestones = ((row.milestones as ProjectMilestone[]) ?? []).filter((_, i) => i !== index);
  const supabase = createAdminClient();
  await supabase.from("projects").update({ milestones }).eq("id", id);
  revalidateAfterChange();
}

export async function uploadProjectScreenshotAction(id: string, formData: FormData) {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;

  const row = await getProject(id);
  const supabase = createAdminClient();

  const extension = file.name.split(".").pop() ?? "png";
  const path = `${DEMO_USER_ID}/project-${id}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage.from("screenshots").upload(path, file);
  if (uploadError) throw new Error(`Failed to upload screenshot: ${uploadError.message}`);

  const current = (row.screenshot_paths as string[]) ?? [];
  await supabase
    .from("projects")
    .update({ screenshot_paths: [...current, path] })
    .eq("id", id);

  revalidateAfterChange();
}

export async function removeProjectScreenshotAction(id: string, path: string) {
  const row = await getProject(id);
  const supabase = createAdminClient();

  await supabase.storage.from("screenshots").remove([path]);

  const current = (row.screenshot_paths as string[]) ?? [];
  await supabase
    .from("projects")
    .update({ screenshot_paths: current.filter((p) => p !== path) })
    .eq("id", id);

  revalidateAfterChange();
}
