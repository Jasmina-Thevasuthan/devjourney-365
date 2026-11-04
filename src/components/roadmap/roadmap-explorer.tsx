"use client";

import * as React from "react";
import { ChevronRight, Construction } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DayTypeBadge, DifficultyBadge, ProgressStatusIndicator } from "@/components/roadmap/day-badges";
import { DayDetailSheet } from "@/components/roadmap/day-detail-sheet";
import { PHASES } from "@/config/phases";
import type { CurriculumDayDetail } from "@/lib/curriculum-data";

export function RoadmapExplorer({ days }: { days: CurriculumDayDetail[] }) {
  const [selectedDay, setSelectedDay] = React.useState<CurriculumDayDetail | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const daysByPhase = React.useMemo(() => {
    const map = new Map<number, CurriculumDayDetail[]>();
    for (const day of days) {
      const list = map.get(day.phaseNumber) ?? [];
      list.push(day);
      map.set(day.phaseNumber, list);
    }
    return map;
  }, [days]);

  function openDay(day: CurriculumDayDetail) {
    setSelectedDay(day);
    setSheetOpen(true);
  }

  return (
    <>
      <Accordion type="multiple" defaultValue={["phase-1"]} className="flex flex-col gap-3">
        {PHASES.map((phase) => {
          const phaseDays = daysByPhase.get(phase.number) ?? [];
          const totalDaysInPhase = phase.endDay - phase.startDay + 1;
          const completedCount = phaseDays.filter((d) => d.progressStatus === "completed").length;

          const weeks = new Map<number, CurriculumDayDetail[]>();
          for (const day of phaseDays) {
            const list = weeks.get(day.weekNumber) ?? [];
            list.push(day);
            weeks.set(day.weekNumber, list);
          }
          const sortedWeekNumbers = Array.from(weeks.keys()).sort((a, b) => a - b);

          return (
            <AccordionItem
              key={phase.number}
              value={`phase-${phase.number}`}
              className="rounded-xl border bg-card px-4"
            >
              <AccordionTrigger className="py-4 hover:no-underline">
                <div className="flex flex-1 flex-wrap items-center justify-between gap-2 pr-2 text-left">
                  <div>
                    <p className="text-sm font-semibold">
                      Phase {phase.number}: {phase.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Days {phase.startDay}–{phase.endDay} · {phase.focus}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0 font-normal text-muted-foreground">
                    {phaseDays.length > 0 ? `${phaseDays.length}/${totalDaysInPhase} days authored` : "Coming soon"}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                {phaseDays.length === 0 ? (
                  <div className="flex items-start gap-3 rounded-lg border border-dashed p-4">
                    <Construction className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      This phase&apos;s day-by-day content hasn&apos;t been written yet. It will appear here as the
                      curriculum is built out, phase by phase.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-5">
                    {completedCount > 0 ? (
                      <div className="flex items-center gap-2">
                        <Progress value={(completedCount / phaseDays.length) * 100} className="h-1.5 flex-1" />
                        <span className="text-xs text-muted-foreground">
                          {completedCount}/{phaseDays.length} completed
                        </span>
                      </div>
                    ) : null}
                    {sortedWeekNumbers.map((weekNumber) => {
                      const weekDays = weeks.get(weekNumber)!.sort((a, b) => a.dayNumber - b.dayNumber);
                      return (
                        <div key={weekNumber}>
                          <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                            Week {weekNumber}
                          </p>
                          <div className="flex flex-col gap-1.5">
                            {weekDays.map((day) => (
                              <button
                                key={day.dayNumber}
                                onClick={() => openDay(day)}
                                className="group flex w-full items-center gap-3 rounded-lg border bg-background px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-accent/40"
                              >
                                <span className="w-14 shrink-0 text-xs font-medium text-muted-foreground">
                                  Day {day.dayNumber}
                                </span>
                                <span className="min-w-0 flex-1 truncate text-sm font-medium">{day.topic}</span>
                                <DayTypeBadge dayType={day.dayType} />
                                <DifficultyBadge difficulty={day.difficulty} />
                                <span className="hidden sm:block">
                                  <ProgressStatusIndicator status={day.progressStatus} />
                                </span>
                                <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      <DayDetailSheet day={selectedDay} open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  );
}
