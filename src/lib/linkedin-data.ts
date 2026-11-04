import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { TOTAL_WEEKS } from "../../curriculum/schema";

export type LinkedInPostStatus = "idea" | "draft" | "ready_to_publish" | "published";

export type LinkedInPost = {
  weekNumber: number;
  status: LinkedInPostStatus;
  draftContent: string;
  imagePaths: string[];
  publishedUrl: string;
  publishedAt: string | null;
  engagementNotes: string;
};

function emptyPost(weekNumber: number): LinkedInPost {
  return {
    weekNumber,
    status: "idea",
    draftContent: "",
    imagePaths: [],
    publishedUrl: "",
    publishedAt: null,
    engagementNotes: "",
  };
}

export async function getAllLinkedInPosts(): Promise<Map<number, LinkedInPost>> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data } = await supabase.from("linkedin_posts").select("*").eq("user_id", user.id);

  const map = new Map<number, LinkedInPost>();
  for (let week = 1; week <= TOTAL_WEEKS; week++) {
    map.set(week, emptyPost(week));
  }
  for (const row of data ?? []) {
    map.set(row.week_number, {
      weekNumber: row.week_number,
      status: row.status as LinkedInPostStatus,
      draftContent: row.draft_content ?? "",
      imagePaths: (row.image_paths as string[]) ?? [],
      publishedUrl: row.published_url ?? "",
      publishedAt: row.published_at,
      engagementNotes: row.engagement_notes ?? "",
    });
  }
  return map;
}
