"use client";

import * as React from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ReflectionField } from "@/components/today/reflection-field";
import { SaveStatus, useSaveStatus } from "@/components/today/save-status";
import {
  lockWeeklyReviewAction,
  saveWeeklyReviewFieldAction,
  type WeeklyReviewField,
} from "@/app/(dashboard)/progress/actions";
import type { WeeklyReview } from "@/lib/weekly-review-data";

const QUESTIONS: { field: WeeklyReviewField; label: string; placeholder: string }[] = [
  { field: "learned", label: "What did I learn this week?", placeholder: "The ideas that stuck." },
  { field: "built", label: "What did I build?", placeholder: "Programs, pages, projects — link them if you like." },
  { field: "difficult", label: "What was difficult?", placeholder: "Where you got stuck." },
  { field: "toRevise", label: "What do I need to improve?", placeholder: "Topics to revisit." },
  { field: "nextWeekGoals", label: "What will I focus on next week?", placeholder: "One or two goals." },
];

// Older reviews may have answers in these extra questions; they're shown (read-only) when filled.
const EXTRA_FIELDS: { key: keyof WeeklyReview; label: string }[] = [
  { key: "solvedIndependently", label: "Solved on my own" },
  { key: "aiHelpedWith", label: "AI helped with" },
  { key: "copiedWithoutUnderstanding", label: "Copied without fully understanding" },
];

export function WeeklyReviewCard({ review }: { review: WeeklyReview }) {
  const week = review.weekNumber;
  const { state, run } = useSaveStatus();
  const extras = EXTRA_FIELDS.filter((f) => String(review[f.key] ?? "").trim());

  const savers = React.useMemo(
    () =>
      Object.fromEntries(
        QUESTIONS.map((q) => [q.field, (value: string) => saveWeeklyReviewFieldAction(week, q.field, value)])
      ) as Record<WeeklyReviewField, (value: string) => ReturnType<typeof saveWeeklyReviewFieldAction>>,
    [week]
  );

  if (review.locked) {
    return (
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3.5" /> Week {week} review finished
          {review.lockedAt ? ` on ${new Date(review.lockedAt).toLocaleDateString()}` : ""}.
        </p>
        {[...QUESTIONS.map((q) => ({ label: q.label, value: review[q.field] })), ...extras.map((f) => ({ label: f.label, value: String(review[f.key]) }))]
          .filter((item) => item.value.trim())
          .map((item) => (
            <div key={item.label}>
              <p className="text-sm font-medium">{item.label}</p>
              <p className="mt-0.5 text-sm whitespace-pre-wrap text-muted-foreground">{item.value}</p>
            </div>
          ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {QUESTIONS.map((q) => (
        <ReflectionField
          key={q.field}
          id={`review-${week}-${q.field}`}
          label={q.label}
          placeholder={q.placeholder}
          initialValue={review[q.field]}
          onSave={savers[q.field]}
        />
      ))}
      {extras.length > 0 ? (
        <div className="rounded-lg bg-muted/40 p-3 text-sm">
          {extras.map((f) => (
            <p key={f.key} className="text-muted-foreground">
              <span className="font-medium text-foreground">{f.label}:</span> {String(review[f.key])}
            </p>
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Lock className="size-3.5" /> Finish week {week} review
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Finish the week {week} review?</AlertDialogTitle>
              <AlertDialogDescription>
                Your answers are already saved. Finishing locks them as a permanent record of this week, so they can&apos;t
                be edited afterwards.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep editing</AlertDialogCancel>
              <AlertDialogAction onClick={() => run(() => lockWeeklyReviewAction(week))}>Finish and lock</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <SaveStatus state={state.kind === "saved" ? { kind: "idle" } : state} />
      </div>
    </div>
  );
}
