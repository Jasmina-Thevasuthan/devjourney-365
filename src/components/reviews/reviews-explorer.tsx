"use client";

import * as React from "react";
import { ChevronRight, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ReviewDetailSheet } from "@/components/reviews/review-detail-sheet";
import type { WeekSummary } from "@/lib/week-summary";
import type { WeeklyReview } from "@/lib/weekly-review-data";

type WeekItem = WeekSummary & WeeklyReview;

export function ReviewsExplorer({ weeks }: { weeks: WeekItem[] }) {
  const [selectedWeek, setSelectedWeek] = React.useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const selected = React.useMemo(() => weeks.find((w) => w.weekNumber === selectedWeek) ?? null, [weeks, selectedWeek]);

  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {weeks.map((week) => (
          <button
            key={week.weekNumber}
            onClick={() => {
              setSelectedWeek(week.weekNumber);
              setSheetOpen(true);
            }}
            className="group flex items-center gap-3 rounded-lg border bg-card px-3 py-3 text-left transition-colors hover:border-primary/40 hover:bg-accent/40"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-medium">Week {week.weekNumber}</p>
                {week.locked ? <Lock className="size-3 text-success" /> : null}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Days {week.startDay}-{week.endDay} · {week.daysCompleted}/{week.totalDaysInWeek} completed
              </p>
            </div>
            {week.locked ? (
              <Badge variant="outline" className="shrink-0 text-xs text-success">
                Locked
              </Badge>
            ) : null}
            <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </button>
        ))}
      </div>

      <ReviewDetailSheet key={selectedWeek} week={selected} open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  );
}
