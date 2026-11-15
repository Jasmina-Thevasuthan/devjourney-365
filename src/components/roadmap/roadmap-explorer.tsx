"use client";

import * as React from "react";
import { CheckCircle2, ChevronDown, ChevronRight, Circle, CircleDot, Search, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DayTypeBadge } from "@/components/roadmap/day-badges";
import { DayDetailSheet } from "@/components/roadmap/day-detail-sheet";
import { PHASES, type Phase } from "@/config/phases";
import { cn } from "@/lib/utils";
import type { RoadmapDaySummary } from "@/lib/curriculum-data";

const MAX_SEARCH_RESULTS = 50;

type DayState = "completed" | "in_progress" | "current" | "past" | "upcoming";

function dayState(day: RoadmapDaySummary, currentDayNumber: number): DayState {
  if (day.progressStatus === "completed") return "completed";
  if (day.dayNumber === currentDayNumber) return "current";
  if (day.progressStatus === "in_progress") return "in_progress";
  return day.dayNumber < currentDayNumber ? "past" : "upcoming";
}

function DayStateIcon({ state, className }: { state: DayState; className?: string }) {
  switch (state) {
    case "completed":
      return <CheckCircle2 aria-label="Completed" className={cn("size-4 text-success", className)} />;
    case "current":
      return <Sun aria-label="Today" className={cn("size-4 text-primary", className)} />;
    case "in_progress":
      return <CircleDot aria-label="In progress" className={cn("size-4 text-warning", className)} />;
    case "past":
      return <Circle aria-label="Not done" className={cn("size-4 text-muted-foreground", className)} />;
    default:
      return <Circle aria-label="Upcoming" className={cn("size-4 text-muted-foreground/40", className)} />;
  }
}

function DayRow({
  day,
  currentDayNumber,
  onOpen,
  showPhase,
}: {
  day: RoadmapDaySummary;
  currentDayNumber: number;
  onOpen: (dayNumber: number) => void;
  showPhase?: boolean;
}) {
  const state = dayState(day, currentDayNumber);
  return (
    <button
      type="button"
      onClick={() => onOpen(day.dayNumber)}
      className={cn(
        "group flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors hover:bg-accent/60",
        state === "current" && "bg-primary/10 hover:bg-primary/15",
        state === "upcoming" && "text-muted-foreground"
      )}
    >
      <DayStateIcon state={state} className="shrink-0" />
      <span className="w-14 shrink-0 text-xs font-medium text-muted-foreground tabular-nums">Day {day.dayNumber}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm">{day.topic}</span>
        {showPhase ? (
          <span className="block truncate text-xs text-muted-foreground">
            Phase {day.phaseNumber} · Week {day.weekNumber}
          </span>
        ) : null}
      </span>
      {state === "current" ? (
        <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground">
          Today
        </span>
      ) : (
        <span className="hidden shrink-0 sm:block">
          <DayTypeBadge dayType={day.dayType} />
        </span>
      )}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
}

function toggleInSet<T>(set: Set<T>, value: T): Set<T> {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

export function RoadmapExplorer({ days, currentDayNumber }: { days: RoadmapDaySummary[]; currentDayNumber: number }) {
  const currentPhase = PHASES.find((p) => currentDayNumber >= p.startDay && currentDayNumber <= p.endDay)?.number ?? 1;
  const currentWeek = days.find((d) => d.dayNumber === currentDayNumber)?.weekNumber ?? 1;

  const [openPhases, setOpenPhases] = React.useState<Set<number>>(() => new Set([currentPhase]));
  const [openWeeks, setOpenWeeks] = React.useState<Set<string>>(() => new Set([`${currentPhase}-${currentWeek}`]));
  const [query, setQuery] = React.useState("");
  const [selectedDay, setSelectedDay] = React.useState<number | null>(null);

  const daysByPhase = React.useMemo(() => {
    const map = new Map<number, RoadmapDaySummary[]>();
    for (const day of days) {
      const list = map.get(day.phaseNumber) ?? [];
      list.push(day);
      map.set(day.phaseNumber, list);
    }
    return map;
  }, [days]);

  const searchResults = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const dayMatch = q.match(/^day\s*(\d+)$/);
    const matches = days.filter((d) =>
      dayMatch
        ? d.dayNumber === Number(dayMatch[1])
        : d.topic.toLowerCase().includes(q) ||
          (d.subtopic ?? "").toLowerCase().includes(q) ||
          d.assignmentTitle.toLowerCase().includes(q)
    );
    return { total: matches.length, shown: matches.slice(0, MAX_SEARCH_RESULTS) };
  }, [days, query]);

  function jumpToToday() {
    setQuery("");
    setOpenPhases((prev) => new Set(prev).add(currentPhase));
    setOpenWeeks((prev) => new Set(prev).add(`${currentPhase}-${currentWeek}`));
    requestAnimationFrame(() => {
      document.getElementById(`roadmap-day-${currentDayNumber}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search topics, e.g. "arrays", "React", or "day 120"'
            className="pr-9 pl-9"
            aria-label="Search the roadmap"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        <Button variant="outline" className="gap-1.5" onClick={jumpToToday}>
          <Sun className="size-4" /> Jump to today
        </Button>
      </div>

      {searchResults ? (
        <div className="rounded-lg border">
          <p className="border-b px-4 py-2.5 text-xs text-muted-foreground">
            {searchResults.total === 0
              ? `No days match "${query.trim()}".`
              : searchResults.total > MAX_SEARCH_RESULTS
                ? `Showing the first ${MAX_SEARCH_RESULTS} of ${searchResults.total} matching days.`
                : `${searchResults.total} matching ${searchResults.total === 1 ? "day" : "days"}.`}
          </p>
          {searchResults.shown.length > 0 ? (
            <div className="flex flex-col p-1">
              {searchResults.shown.map((day) => (
                <DayRow key={day.dayNumber} day={day} currentDayNumber={currentDayNumber} onOpen={setSelectedDay} showPhase />
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <ol className="relative flex flex-col gap-2">
          {PHASES.map((phase) => (
            <PhaseItem
              key={phase.number}
              phase={phase}
              days={daysByPhase.get(phase.number) ?? []}
              currentDayNumber={currentDayNumber}
              open={openPhases.has(phase.number)}
              onToggle={() => setOpenPhases((prev) => toggleInSet(prev, phase.number))}
              openWeeks={openWeeks}
              onToggleWeek={(key) => setOpenWeeks((prev) => toggleInSet(prev, key))}
              onOpenDay={setSelectedDay}
            />
          ))}
        </ol>
      )}

      <DayDetailSheet
        dayNumber={selectedDay}
        currentDayNumber={currentDayNumber}
        onChangeDay={setSelectedDay}
        onClose={() => setSelectedDay(null)}
      />
    </div>
  );
}

function PhaseItem({
  phase,
  days,
  currentDayNumber,
  open,
  onToggle,
  openWeeks,
  onToggleWeek,
  onOpenDay,
}: {
  phase: Phase;
  days: RoadmapDaySummary[];
  currentDayNumber: number;
  open: boolean;
  onToggle: () => void;
  openWeeks: Set<string>;
  onToggleWeek: (key: string) => void;
  onOpenDay: (dayNumber: number) => void;
}) {
  const totalDays = phase.endDay - phase.startDay + 1;
  const completed = days.filter((d) => d.progressStatus === "completed").length;
  const isCurrent = currentDayNumber >= phase.startDay && currentDayNumber <= phase.endDay;
  const isDone = completed === totalDays;
  const isPast = currentDayNumber > phase.endDay;

  const weeks = React.useMemo(() => {
    const map = new Map<number, RoadmapDaySummary[]>();
    for (const day of days) {
      const list = map.get(day.weekNumber) ?? [];
      list.push(day);
      map.set(day.weekNumber, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a - b);
  }, [days]);

  return (
    <li className={cn("rounded-lg border", isCurrent && "border-primary/40")}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
            isDone
              ? "border-success/40 bg-success/15 text-success"
              : isCurrent
                ? "border-primary bg-primary text-primary-foreground"
                : isPast
                  ? "border-border text-foreground"
                  : "border-border text-muted-foreground"
          )}
        >
          {isDone ? <CheckCircle2 className="size-4" /> : phase.number}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2">
            <span className="text-sm font-semibold">
              Phase {phase.number}: {phase.title}
            </span>{" "}
            {isCurrent ? <span className="text-xs font-medium text-primary">Current</span> : null}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            Days {phase.startDay}–{phase.endDay} · {phase.focus}
          </span>
        </span>
        <span className="hidden shrink-0 text-xs text-muted-foreground tabular-nums sm:block">
          {completed}/{totalDays} done
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open ? (
        <div className="flex flex-col gap-1 border-t px-2 py-2 sm:px-3">
          {weeks.length === 0 ? (
            <p className="px-2 py-3 text-sm text-muted-foreground">
              This phase&apos;s lessons aren&apos;t in the database yet. Run <code>npm run db:seed</code> to load them.
            </p>
          ) : (
            weeks.map(([weekNumber, weekDays]) => {
              const key = `${phase.number}-${weekNumber}`;
              const weekOpen = openWeeks.has(key);
              const first = weekDays[0].dayNumber;
              const last = weekDays[weekDays.length - 1].dayNumber;
              const weekCompleted = weekDays.filter((d) => d.progressStatus === "completed").length;
              const containsToday = currentDayNumber >= first && currentDayNumber <= last;
              return (
                <div key={key}>
                  <button
                    type="button"
                    onClick={() => onToggleWeek(key)}
                    aria-expanded={weekOpen}
                    className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-accent/50"
                  >
                    <ChevronRight
                      className={cn("size-4 shrink-0 text-muted-foreground transition-transform", weekOpen && "rotate-90")}
                    />
                    <span className="flex-1 text-sm font-medium">
                      Week {weekNumber}{" "}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        · Days {first}–{last}
                      </span>
                      {containsToday ? (
                        <>
                          {" "}
                          <span className="ml-1 text-xs font-medium text-primary">· This week</span>
                        </>
                      ) : null}
                    </span>
                    <span className="hidden items-center gap-1 sm:flex" aria-hidden>
                      {weekDays.map((d) => {
                        const s = dayState(d, currentDayNumber);
                        return (
                          <span
                            key={d.dayNumber}
                            className={cn(
                              "size-1.5 rounded-full",
                              s === "completed"
                                ? "bg-success"
                                : s === "current"
                                  ? "bg-primary"
                                  : s === "in_progress"
                                    ? "bg-warning"
                                    : "bg-muted-foreground/25"
                            )}
                          />
                        );
                      })}
                    </span>
                    <span className="w-10 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
                      {weekCompleted}/{weekDays.length}
                    </span>
                  </button>
                  {weekOpen ? (
                    <div className="ml-4 flex flex-col border-l pl-2 sm:ml-5">
                      {weekDays.map((day) => (
                        <div key={day.dayNumber} id={`roadmap-day-${day.dayNumber}`}>
                          <DayRow day={day} currentDayNumber={currentDayNumber} onOpen={onOpenDay} />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      ) : null}
    </li>
  );
}
