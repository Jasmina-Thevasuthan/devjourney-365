"use client";

import * as React from "react";
import { Lock, LockOpen } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { saveReviewDraftAction, lockReviewAction, type ReviewFields } from "@/app/(dashboard)/reviews/actions";
import type { WeekSummary } from "@/lib/week-summary";
import type { WeeklyReview } from "@/lib/weekly-review-data";

const QUESTIONS: { key: keyof ReviewFields; label: string; placeholder: string }[] = [
  { key: "learned", label: "What did I learn?", placeholder: "The real concepts that clicked this week..." },
  { key: "built", label: "What did I build?", placeholder: "Projects, features, or exercises completed..." },
  { key: "difficult", label: "What was difficult?", placeholder: "Where you got stuck or confused..." },
  { key: "solvedIndependently", label: "What did I solve independently?", placeholder: "Without looking anything up..." },
  { key: "aiHelpedWith", label: "What did AI help me with?", placeholder: "Be honest — this isn't a penalty, it's data..." },
  { key: "copiedWithoutUnderstanding", label: "What did I copy without understanding?", placeholder: "Flag it so you can revisit it..." },
  { key: "toRevise", label: "What should I revise?", placeholder: "Topics or skills to go back over..." },
  { key: "nextWeekGoals", label: "What will I improve next week?", placeholder: "Concrete, specific goals..." },
];

export function ReviewDetailSheet({
  week,
  open,
  onOpenChange,
}: {
  week: (WeekSummary & WeeklyReview) | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = React.useTransition();
  const [values, setValues] = React.useState<Record<string, string>>(() => ({
    learned: week?.learned ?? "",
    built: week?.built ?? "",
    difficult: week?.difficult ?? "",
    solvedIndependently: week?.solvedIndependently ?? "",
    aiHelpedWith: week?.aiHelpedWith ?? "",
    copiedWithoutUnderstanding: week?.copiedWithoutUnderstanding ?? "",
    toRevise: week?.toRevise ?? "",
    nextWeekGoals: week?.nextWeekGoals ?? "",
  }));
  const [lockError, setLockError] = React.useState<string | null>(null);

  if (!week) return null;

  function handleBlur(key: keyof ReviewFields) {
    if (!week || week.locked) return;
    startTransition(() => saveReviewDraftAction(week.weekNumber, { [key]: values[key] } as ReviewFields));
  }

  function handleLock() {
    if (!week) return;
    setLockError(null);
    startTransition(async () => {
      try {
        await lockReviewAction(week.weekNumber);
      } catch (err) {
        setLockError(err instanceof Error ? err.message : "Could not lock this review.");
      }
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="gap-2 border-b">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              Week {week.weekNumber} · Days {week.startDay}-{week.endDay}
            </Badge>
            {week.locked ? (
              <Badge variant="outline" className="gap-1 text-success">
                <Lock className="size-3" /> Locked
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1 text-muted-foreground">
                <LockOpen className="size-3" /> Editable
              </Badge>
            )}
          </div>
          <SheetTitle className="text-left text-lg">Week {week.weekNumber} Review</SheetTitle>
          <SheetDescription className="text-left">
            {week.daysCompleted}/{week.totalDaysInWeek} days completed · {Math.round(week.totalMinutes / 60)}h logged ·{" "}
            {week.assignmentsPassed} assignment(s) passed
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-6 px-4 pb-8 pt-2 sm:px-6">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Exercises completed</p>
                <p className="font-medium">{week.exercisesCompleted}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Assignments submitted</p>
                <p className="font-medium">{week.assignmentsSubmitted}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Strongest area</p>
                <p className="font-medium">
                  {week.strongestCategory ? `${week.strongestCategory.category} (${week.strongestCategory.averageScore})` : "Not enough graded work yet"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Weakest area</p>
                <p className="font-medium">
                  {week.weakestCategory ? `${week.weakestCategory.category} (${week.weakestCategory.averageScore})` : "Not enough graded work yet"}
                </p>
              </div>
            </div>

            {week.topics.length > 0 ? (
              <div>
                <h3 className="text-sm font-semibold">Topics Covered</h3>
                <p className="mt-2 text-sm text-muted-foreground">{week.topics.join(", ")}</p>
              </div>
            ) : null}

            <Separator />

            {QUESTIONS.map((q) => (
              <div key={q.key}>
                <Label htmlFor={q.key} className="text-sm font-semibold">
                  {q.label}
                </Label>
                <Textarea
                  id={q.key}
                  className="mt-2"
                  rows={3}
                  value={values[q.key] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [q.key]: e.target.value }))}
                  onBlur={() => handleBlur(q.key)}
                  placeholder={q.placeholder}
                  disabled={week.locked || isPending}
                />
              </div>
            ))}

            {lockError ? <p className="text-sm text-destructive">{lockError}</p> : null}

            {!week.locked ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="w-fit gap-2" disabled={isPending}>
                    <Lock className="size-4" /> Lock This Review
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Lock Week {week.weekNumber}&apos;s review?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Locking makes this review a permanent historical record — it can no longer be edited.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Not yet</AlertDialogCancel>
                    <AlertDialogAction onClick={handleLock}>Lock it in</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <p className="text-xs text-muted-foreground">
                Locked {week.lockedAt ? new Date(week.lockedAt).toLocaleDateString() : ""} — this record is permanent.
              </p>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
