"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { PostStatusBadge } from "@/components/linkedin/post-status-badge";
import { PostDetailSheet } from "@/components/linkedin/post-detail-sheet";
import { getLinkedInEraForWeek } from "@/config/linkedin-content-plan";
import type { LinkedInPost } from "@/lib/linkedin-data";
import type { WeekSummary } from "@/lib/week-summary";

type PostItem = LinkedInPost & { weekSummary: WeekSummary };

export function LinkedInExplorer({ posts }: { posts: PostItem[] }) {
  const [selectedWeek, setSelectedWeek] = React.useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const selected = React.useMemo(() => {
    const post = posts.find((p) => p.weekNumber === selectedWeek);
    if (!post) return null;
    return { ...post, era: getLinkedInEraForWeek(post.weekNumber) };
  }, [posts, selectedWeek]);

  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => {
          const era = getLinkedInEraForWeek(post.weekNumber);
          return (
            <button
              key={post.weekNumber}
              onClick={() => {
                setSelectedWeek(post.weekNumber);
                setSheetOpen(true);
              }}
              className="group flex items-center gap-3 rounded-lg border bg-card px-3 py-3 text-left transition-colors hover:border-primary/40 hover:bg-accent/40"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">Week {post.weekNumber}: {era.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {post.weekSummary.daysCompleted}/{post.weekSummary.totalDaysInWeek} days completed
                </p>
              </div>
              <PostStatusBadge status={post.status} />
              <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </button>
          );
        })}
      </div>

      <PostDetailSheet key={selectedWeek} post={selected} open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  );
}
