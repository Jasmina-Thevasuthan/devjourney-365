"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import type { Database } from "@/lib/supabase/types";

function revalidateAfterChange() {
  revalidatePath("/linkedin");
}

async function getContext() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  return { supabase, userId: user.id };
}

async function getOrCreatePost(supabase: SupabaseClient<Database>, userId: string, weekNumber: number) {
  const { data: existing } = await supabase
    .from("linkedin_posts")
    .select("*")
    .eq("user_id", userId)
    .eq("week_number", weekNumber)
    .maybeSingle();

  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("linkedin_posts")
    .insert({ user_id: userId, week_number: weekNumber })
    .select("*")
    .single();

  if (error) throw new Error(`Failed to create post: ${error.message}`);
  return created;
}

export async function saveDraftAction(weekNumber: number, draftContent: string) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreatePost(supabase, userId, weekNumber);
  await supabase
    .from("linkedin_posts")
    .update({ draft_content: draftContent, status: row.status === "idea" ? "draft" : row.status })
    .eq("id", row.id);
  revalidateAfterChange();
}

export async function setReadyToPublishAction(weekNumber: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreatePost(supabase, userId, weekNumber);
  if (!row.draft_content) throw new Error("Write a draft before marking it ready to publish.");
  await supabase.from("linkedin_posts").update({ status: "ready_to_publish" }).eq("id", row.id);
  revalidateAfterChange();
}

export async function backToDraftAction(weekNumber: number) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreatePost(supabase, userId, weekNumber);
  await supabase.from("linkedin_posts").update({ status: "draft" }).eq("id", row.id);
  revalidateAfterChange();
}

export async function markPublishedAction(weekNumber: number, publishedUrl: string) {
  if (!publishedUrl.trim()) throw new Error("Add the published post's URL before marking it published.");
  const { supabase, userId } = await getContext();
  const row = await getOrCreatePost(supabase, userId, weekNumber);
  await supabase
    .from("linkedin_posts")
    .update({ status: "published", published_url: publishedUrl, published_at: new Date().toISOString() })
    .eq("id", row.id);
  revalidateAfterChange();
}

export async function saveEngagementNotesAction(weekNumber: number, engagementNotes: string) {
  const { supabase, userId } = await getContext();
  const row = await getOrCreatePost(supabase, userId, weekNumber);
  await supabase.from("linkedin_posts").update({ engagement_notes: engagementNotes }).eq("id", row.id);
  revalidateAfterChange();
}

export async function uploadLinkedInImageAction(weekNumber: number, formData: FormData) {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;

  const { supabase, userId } = await getContext();
  const row = await getOrCreatePost(supabase, userId, weekNumber);

  const extension = file.name.split(".").pop() ?? "png";
  const path = `${userId}/linkedin-${weekNumber}/${Date.now()}.${extension}`;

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
  const { supabase, userId } = await getContext();
  const row = await getOrCreatePost(supabase, userId, weekNumber);

  await supabase.storage.from("screenshots").remove([path]);

  const current = (row.image_paths as string[]) ?? [];
  await supabase
    .from("linkedin_posts")
    .update({ image_paths: current.filter((p) => p !== path) })
    .eq("id", row.id);

  revalidateAfterChange();
}
