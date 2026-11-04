import { PageHeader } from "@/components/layout/page-header";
import { LinkedInExplorer } from "@/components/linkedin/linkedin-explorer";
import { getAllWeekSummaries } from "@/lib/week-summary";
import { getAllLinkedInPosts } from "@/lib/linkedin-data";

export const dynamic = "force-dynamic";

export default async function LinkedInStudioPage() {
  const [summaries, posts] = await Promise.all([getAllWeekSummaries(), getAllLinkedInPosts()]);
  const weekSummaryByNumber = new Map(summaries.map((s) => [s.weekNumber, s]));
  const items = Array.from(posts.values()).map((post) => ({
    ...post,
    weekSummary: weekSummaryByNumber.get(post.weekNumber)!,
  }));
  const publishedCount = items.filter((p) => p.status === "published").length;

  return (
    <div>
      <PageHeader
        title="LinkedIn Studio"
        description={`${publishedCount} of 52 weekly posts published. Drafts are only ever built from your real recorded progress.`}
      />
      <LinkedInExplorer posts={items} />
    </div>
  );
}
