"use client";

import * as React from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { SaveStatus, useSaveStatus } from "@/components/today/save-status";
import { markCompleteAction, reopenDayAction, setConfidenceAction } from "@/app/(dashboard)/daily/actions";

export function ConfidencePicker({ dayNumber, initialRating }: { dayNumber: number; initialRating: number | null }) {
  const [rating, setRating] = React.useState(initialRating);
  const { state, run } = useSaveStatus();

  async function choose(next: number) {
    const previous = rating;
    setRating(next);
    const ok = await run(() => setConfidenceAction(dayNumber, next));
    if (!ok) setRating(previous);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span id={`confidence-${dayNumber}`} className="text-sm font-medium">
          How confident do you feel? <span className="font-normal text-muted-foreground">(1 = not yet, 5 = very)</span>
        </span>
        <SaveStatus state={state} />
      </div>
      <div role="group" aria-labelledby={`confidence-${dayNumber}`} className="flex gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => choose(value)}
            aria-pressed={rating === value}
            aria-label={`Confidence ${value} out of 5`}
            className={cn(
              "flex size-10 items-center justify-center rounded-lg border text-sm font-medium transition-colors",
              rating === value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
            )}
          >
            {value}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Completing needs every checklist item ticked (the server checks this too). A completed day
 * stays fully editable; "Reopen" only clears the completed flag and keeps everything else.
 */
export function CompleteDay({
  dayNumber,
  isCompleted,
  tasksChecked,
  tasksTotal,
}: {
  dayNumber: number;
  isCompleted: boolean;
  tasksChecked: number;
  tasksTotal: number;
}) {
  const { state, run } = useSaveStatus();
  const [justCompleted, setJustCompleted] = React.useState(false);
  const remaining = Math.max(tasksTotal - tasksChecked, 0);

  if (isCompleted) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-success/30 bg-success/10 px-4 py-3">
        <span className="flex items-center gap-2 text-sm font-medium text-success">
          <CheckCircle2 className="size-4" />
          {justCompleted ? `Day ${dayNumber} complete. Nice work — your progress is saved.` : `Day ${dayNumber} is complete.`}
        </span>
        <div className="flex items-center gap-2">
          <SaveStatus state={state.kind === "saved" ? { kind: "idle" } : state} />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
                <RotateCcw className="size-3.5" /> Reopen
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reopen Day {dayNumber}?</AlertDialogTitle>
                <AlertDialogDescription>
                  This marks the day as not finished yet. Your checklist, notes, confidence and logged time all stay as
                  they are. You can still edit notes on a completed day without reopening it.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it complete</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    setJustCompleted(false);
                    run(() => reopenDayAction(dayNumber));
                  }}
                >
                  Reopen day
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        size="lg"
        className="w-full gap-2 sm:w-fit"
        disabled={remaining > 0 || state.kind === "saving"}
        onClick={async () => {
          const ok = await run(() => markCompleteAction(dayNumber));
          if (ok) setJustCompleted(true);
        }}
      >
        <CheckCircle2 className="size-4" /> Complete Day {dayNumber}
      </Button>
      {remaining > 0 ? (
        <p className="text-xs text-muted-foreground">
          Tick off the {remaining} remaining checklist {remaining === 1 ? "item" : "items"} to complete the day.
        </p>
      ) : null}
      <SaveStatus state={state.kind === "saved" ? { kind: "idle" } : state} />
    </div>
  );
}
