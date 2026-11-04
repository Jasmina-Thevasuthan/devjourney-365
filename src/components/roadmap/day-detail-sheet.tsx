"use client";

import { Clock, ExternalLink } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { DayTypeBadge, DifficultyBadge, ProgressStatusIndicator } from "@/components/roadmap/day-badges";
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

export function DayDetailSheet({
  day,
  open,
  onOpenChange,
}: {
  day: CurriculumDayDetail | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        {day ? (
          <>
            <SheetHeader className="gap-3 border-b">
              <div className="flex flex-wrap items-center gap-2">
                <DayTypeBadge dayType={day.dayType} />
                <DifficultyBadge difficulty={day.difficulty} />
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3.5" /> {Math.round(day.estimatedMinutes / 60)}h
                </span>
                <ProgressStatusIndicator status={day.progressStatus} />
              </div>
              <SheetTitle className="text-left text-lg">
                Day {day.dayNumber}: {day.topic}
              </SheetTitle>
              {day.subtopic ? <SheetDescription className="text-left">{day.subtopic}</SheetDescription> : null}
            </SheetHeader>

            <ScrollArea className="flex-1">
              <div className="flex flex-col gap-6 px-4 pb-8 pt-2 sm:px-6">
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
            </ScrollArea>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
