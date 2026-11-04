"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient, DEMO_USER_ID } from "@/lib/supabase/admin";

function revalidateAfterChange() {
  revalidatePath("/linkedin");
}

async function getOrCreatePost(weekNumber: number) {
  const supabase = createAdminClient();
  const { data: existing } = await supabase
    .from("linkedin_posts")
    .select("*")
    .eq("user_id", DEMO_USER_ID)
    .eq("week_number", weekNumber)
    .maybeSingle();

  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("linkedin_posts")
    .insert({ user_id: DEMO_USER_ID, week_number: weekNumber })
    .select("*")
    .single();

  if (error) throw new Error(`Failed to create post: ${error.message}`);
  return created;
}

export async function saveDraftAction(weekNumber: number, draftContent: string) {
  const row = await getOrCreatePost(weekNumber);
  const supabase = createAdminClient();
  await supabase
    .from("linkedin_posts")
    .update({ draft_content: draftContent, status: row.status === "idea" ? "draft" : row.status })
    .eq("id", row.id);
  revalidateAfterChange();
}

export async function setReadyToPublishAction(weekNumber: number) {
  const row = await getOrCreatePost(weekNumber);
  if (!row.draft_content) throw new Error("Write a draft before marking it ready to publish.");
  const supabase = createAdminClient();
  await supabase.from("linkedin_posts").update({ status: "ready_to_publish" }).eq("id", row.id);
  revalidateAfterChange();
}

export async function backToDraftAction(weekNumber: number) {
  const row = await getOrCreatePost(weekNumber);
  const supabase = createAdminClient();
  await supabase.from("linkedin_posts").update({ status: "draft" }).eq("id", row.id);
  revalidateAfterChange();
}

export async function markPublishedAction(weekNumber: number, publishedUrl: string) {
  if (!publishedUrl.trim()) throw new Error("Add the published post's URL before marking it published.");
  const row = await getOrCreatePost(weekNumber);
  const supabase = createAdminClient();
  await supabase
    .from("linkedin_posts")
    .update({ status: "published", published_url: publishedUrl, published_at: new Date().toISOString() })
    .eq("id", row.id);
  revalidateAfterChange();
}

export async function saveEngagementNotesAction(weekNumber: number, engagementNotes: string) {
  const row = await getOrCreatePost(weekNumber);
  const supabase = createAdminClient();
  await supabase.from("linkedin_posts").update({ engagement_notes: engagementNotes }).eq("id", row.id);
  revalidateAfterChange();
}

export async function uploadLinkedInImageAction(weekNumber: number, formData: FormData) {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;

  const row = await getOrCreatePost(weekNumber);
  const supabase = createAdminClient();

  const extension = file.name.split(".").pop() ?? "png";
  const path = `${DEMO_USER_ID}/linkedin-${weekNumber}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage.from("screenshots").upload(path, file);
  if (uploadError) throw new Error(`Failed to upload image: ${uploadError.message}`);

  const current = (row.image_paths as string[]) ?? [];
  await supabase
    .from("linkedin_posts")
    .update({ image_paths: [...current, path] })
    .eq("id", row.id);

  revalidateAfterChange();
}

export async function removeLinkedInImageAction(weekNumber: number, path: string) {
  const row = await getOrCreatePost(weekNumber);
  const supabase = createAdminClient();

  await supabase.storage.from("screenshots").remove([path]);

  const current = (row.image_paths as string[]) ?? [];
  await supabase
    .from("linkedin_posts")
    .update({ image_paths: current.filter((p) => p !== path) })
    .eq("id", row.id);

  revalidateAfterChange();
}
