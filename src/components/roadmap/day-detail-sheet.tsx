"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Clock, ExternalLink, Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { DayTypeBadge, DifficultyBadge, ProgressStatusIndicator } from "@/components/roadmap/day-badges";
import { getRoadmapDayAction } from "@/app/(dashboard)/roadmap/actions";
import { PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";
import type { CurriculumDayDetail } from "@/lib/curriculum-data";

function Section({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

type LoadState =
  | { kind: "loading" }
  | { kind: "loaded"; day: CurriculumDayDetail | null }
  | { kind: "error"; message: string };

/**
 * The complete lesson for one day, read-only. Loaded on demand (and cached for the session),
 * with previous/next buttons so you can page through the curriculum without closing it.
 */
export function DayDetailSheet({
  dayNumber,
  currentDayNumber,
  onChangeDay,
  onClose,
}: {
  dayNumber: number | null;
  currentDayNumber: number;
  onChangeDay: (dayNumber: number) => void;
  onClose: () => void;
}) {
  // Results per day number: a loaded lesson (or null if not written) or an error message.
  const [results, setResults] = React.useState<Record<number, LoadState>>({});

  React.useEffect(() => {
    if (dayNumber === null || results[dayNumber]?.kind === "loaded") return;
    let cancelled = false;
    getRoadmapDayAction(dayNumber)
      .then((result) => {
        if (cancelled) return;
        setResults((prev) => ({
          ...prev,
          [dayNumber]: result.ok ? { kind: "loaded", day: result.day } : { kind: "error", message: result.error },
        }));
      })
      .catch(() => {
        if (cancelled) return;
        setResults((prev) => ({
          ...prev,
          [dayNumber]: { kind: "error", message: "Couldn't reach the server. Try again." },
        }));
      });
    return () => {
      cancelled = true;
    };
    // Only re-run when the selected day changes; `results` is read just to skip cached days.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayNumber]);

  const state: LoadState = (dayNumber !== null && results[dayNumber]) || { kind: "loading" };

  const day = state.kind === "loaded" ? state.day : null;

  return (
    <Sheet open={dayNumber !== null} onOpenChange={(open) => (open ? null : onClose())}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        {dayNumber !== null ? (
          <>
            <SheetHeader className="gap-3 border-b px-4 pt-4 pb-4 sm:px-6">
              <div className="flex items-center gap-1 pr-8">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Previous day"
                  disabled={dayNumber <= 1}
                  onClick={() => onChangeDay(dayNumber - 1)}
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <span className="text-sm font-medium tabular-nums">
                  Day {dayNumber} <span className="text-muted-foreground">of {PROGRAM_LENGTH_DAYS}</span>
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Next day"
                  disabled={dayNumber >= PROGRAM_LENGTH_DAYS}
                  onClick={() => onChangeDay(dayNumber + 1)}
                >
                  <ChevronRight className="size-4" />
                </Button>
                {dayNumber === currentDayNumber ? (
                  <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground">
                    Today
                  </span>
                ) : null}
              </div>
              {day ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <DayTypeBadge dayType={day.dayType} />
                    <DifficultyBadge difficulty={day.difficulty} />
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3.5" /> about {Math.round((day.estimatedMinutes / 60) * 10) / 10}h
                    </span>
                    <ProgressStatusIndicator status={day.progressStatus} />
                  </div>
                  <SheetTitle className="text-left text-lg">{day.topic}</SheetTitle>
                  {day.subtopic ? <SheetDescription className="text-left">{day.subtopic}</SheetDescription> : null}
                  <Button asChild size="sm" className="w-fit gap-1.5">
                    <Link href={dayNumber === currentDayNumber ? "/" : `/?day=${dayNumber}`}>
                      {dayNumber === currentDayNumber ? "Go to today's lesson" : "Open this day"}{" "}
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </>
              ) : (
                <SheetTitle className="sr-only">Day {dayNumber}</SheetTitle>
              )}
            </SheetHeader>

            <div className="flex-1 overflow-y-auto">
              {state.kind === "loading" ? (
                <p className="flex items-center gap-2 px-6 py-8 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Loading lesson…
                </p>
              ) : state.kind === "error" ? (
                <p className="px-6 py-8 text-sm text-destructive">{state.message}</p>
              ) : !day ? (
                <p className="px-6 py-8 text-sm text-muted-foreground">This day&apos;s lesson isn&apos;t in the database yet.</p>
              ) : (
                <div className="flex flex-col gap-6 px-4 pt-4 pb-10 sm:px-6">
                  <Section title="Learning objectives" items={day.objectives} />
                  <Section title="Concepts to understand" items={day.concepts} />
                  <Section title="Tasks" items={day.tasks} />
                  <Section title="Coding exercises" items={day.exercises} />

                  <div>
                    <h3 className="text-sm font-semibold">Assignment</h3>
                    <p className="mt-2 text-sm font-medium">{day.assignmentTitle}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{day.assignmentDescription}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">Expected deliverable</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{day.deliverable}</p>
                  </div>

                  <Section title="Completion criteria" items={day.completionCriteria} />
                  <Section title="Self-assessment questions" items={day.selfAssessmentQuestions} />

                  {day.prerequisites.length > 0 ? (
                    <div>
                      <h3 className="text-sm font-semibold">Prerequisites</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{day.prerequisites.join(", ")}</p>
                    </div>
                  ) : null}

                  {day.resources.length > 0 ? (
                    <div>
                      <Separator className="mb-4" />
                      <h3 className="text-sm font-semibold">Recommended resources</h3>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        {day.resources.map((resource, i) => (
                          <li key={i}>
                            {resource.url ? (
                              <a
                                href={resource.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-primary hover:underline"
                              >
                                {resource.title} <ExternalLink className="size-3" />
                              </a>
                            ) : (
                              <span className="text-muted-foreground">{resource.title}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
