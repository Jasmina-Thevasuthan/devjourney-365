"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DayTypeBadge } from "@/components/roadmap/day-badges";
import { Checklist } from "@/components/daily/checklist";
import { Timer } from "@/components/daily/timer";
import { ReflectionField } from "@/components/today/reflection-field";
import { CompleteDay, ConfidencePicker } from "@/components/today/complete-day";
import { MoreDetails } from "@/components/today/more-details";
import { saveReflectionAction } from "@/app/(dashboard)/daily/actions";
import type { ActiveSession, DailyLearningDay, DailyLearningProgress } from "@/lib/daily-learning-data";

export type TodayViewProps = {
  day: DailyLearningDay;
  progress: DailyLearningProgress;
  activeSession: ActiveSession;
  currentDayNumber: number;
  phaseLabel: string | null;
  dateLabel: string;
  hasPrevDay: boolean;
  hasNextDay: boolean;
  dailyTargetMinutes: number;
  /** False before the start date: Day 1 is shown as a preview of what starts tomorrow. */
  programStarted: boolean;
};

function Section({
  step,
  title,
  aside,
  children,
}: {
  step: number;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 border-t pt-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-base font-semibold">
          <span className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
            {step}
          </span>
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function TodayView({
  day,
  progress,
  activeSession,
  currentDayNumber,
  phaseLabel,
  dateLabel,
  hasPrevDay,
  hasNextDay,
  dailyTargetMinutes,
  programStarted,
}: TodayViewProps) {
  const dayNumber = day.dayNumber;
  const isToday = dayNumber === currentDayNumber;
  const [tasksChecked, setTasksChecked] = React.useState(progress.completedTaskIndices.length);
  const [exercisesChecked, setExercisesChecked] = React.useState(progress.completedExerciseIndices.length);
  const saveNotes = React.useCallback((notes: string) => saveReflectionAction(dayNumber, { notes }), [dayNumber]);
  const saveBlockers = React.useCallback((blockers: string) => saveReflectionAction(dayNumber, { blockers }), [dayNumber]);
  const gradedDay = day.dayType === "project" || day.dayType === "assessment";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      {/* Header: which day, which phase, what the topic is. */}
      <header className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2 pt-1">
            <Badge variant="secondary">Day {dayNumber}</Badge>
            <DayTypeBadge dayType={day.dayType} />
            {phaseLabel ? <span className="w-full text-xs text-muted-foreground sm:w-auto">{phaseLabel}</span> : null}
          </div>
          <div className="shrink-0">
            <DayNav dayNumber={dayNumber} isToday={isToday} hasPrev={hasPrevDay} hasNext={hasNextDay} />
          </div>
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{day.topic}</h1>
          {day.subtopic ? <p className="mt-1 text-muted-foreground">{day.subtopic}</p> : null}
          <p className="mt-1 text-sm text-muted-foreground">
            {!programStarted ? "Starts " : isToday ? "Today · " : ""}
            {dateLabel} · about {Math.round((day.estimatedMinutes / 60) * 10) / 10}h
          </p>
        </div>
        {!isToday ? (
          <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            You&apos;re viewing Day {dayNumber}.{" "}
            <Link href="/" className="font-medium text-primary hover:underline">
              Back to today (Day {currentDayNumber})
            </Link>
          </p>
        ) : null}
        <Timer
          dayNumber={dayNumber}
          activeSession={activeSession}
          actualMinutes={progress.actualMinutes}
          targetMinutes={dailyTargetMinutes}
        />
      </header>

      <Section step={1} title="What to learn">
        <ul className="list-inside list-disc space-y-1.5 text-sm">
          {day.objectives.map((objective, i) => (
            <li key={i}>{objective}</li>
          ))}
        </ul>
        {day.concepts.length > 0 ? (
          <details className="group text-sm">
            <summary className="flex w-fit cursor-pointer list-none items-center gap-1 text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
              Key concepts ({day.concepts.length})
              <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="mt-2 list-inside list-disc space-y-1 text-muted-foreground">
              {day.concepts.map((concept, i) => (
                <li key={i}>{concept}</li>
              ))}
            </ul>
          </details>
        ) : null}
        {day.resources.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Resources</span>
            <ul className="flex flex-col gap-1 text-sm">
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
      </Section>

      <Section
        step={2}
        title="Today's checklist"
        aside={
          <span className="text-xs text-muted-foreground">
            {tasksChecked}/{day.tasks.length} done
          </span>
        }
      >
        <Checklist
          dayNumber={dayNumber}
          kind="task"
          items={day.tasks}
          completedIndices={progress.completedTaskIndices}
          onCountChange={setTasksChecked}
        />
      </Section>

      <Section
        step={3}
        title="Practise"
        aside={
          day.exercises.length > 0 ? (
            <span className="text-xs text-muted-foreground">
              {exercisesChecked}/{day.exercises.length} done
            </span>
          ) : null
        }
      >
        {day.exercises.length > 0 ? (
          <Checklist
            dayNumber={dayNumber}
            kind="exercise"
            items={day.exercises}
            completedIndices={progress.completedExerciseIndices}
            onCountChange={setExercisesChecked}
          />
        ) : null}
        <div className="rounded-lg border bg-muted/30 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium">Assignment: {day.assignmentTitle}</p>
            {gradedDay ? <Badge variant="outline">Graded</Badge> : null}
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">{day.assignmentDescription}</p>
          <p className="mt-3 flex items-start gap-2 text-sm">
            <Target className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <span className="font-medium">Done when: </span>
              <span className="text-muted-foreground">{day.deliverable}</span>
            </span>
          </p>
          {gradedDay ? (
            <Button asChild size="sm" variant="outline" className="mt-3">
              <Link href="/assignments">Submit for grading</Link>
            </Button>
          ) : null}
        </div>
      </Section>

      <Section step={4} title="Save your progress">
        <ReflectionField
          id={`learned-${dayNumber}`}
          label="What did I learn today?"
          placeholder="A few words is enough."
          initialValue={progress.notes}
          onSave={saveNotes}
        />
        <ReflectionField
          id={`difficult-${dayNumber}`}
          label="What was difficult?"
          placeholder="Anything that confused you or that you got stuck on."
          initialValue={progress.blockers}
          onSave={saveBlockers}
        />
        <ConfidencePicker dayNumber={dayNumber} initialRating={progress.confidenceRating} />
        <MoreDetails dayNumber={dayNumber} githubUrl={progress.githubUrl} screenshotPaths={progress.screenshotPaths} />
        <CompleteDay
          dayNumber={dayNumber}
          isCompleted={progress.status === "completed"}
          tasksChecked={tasksChecked}
          tasksTotal={day.tasks.length}
        />
      </Section>
    </div>
  );
}

function DayNav({
  dayNumber,
  isToday,
  hasPrev,
  hasNext,
}: {
  dayNumber: number;
  isToday: boolean;
  hasPrev: boolean;
  hasNext: boolean;
}) {
  return (
    <nav aria-label="Change day" className="flex items-center gap-1">
      {hasPrev ? (
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/?day=${dayNumber - 1}`} aria-label="Previous day">
            <ChevronLeft className="size-4" />
          </Link>
        </Button>
      ) : (
        <Button variant="ghost" size="icon" disabled aria-label="Previous day">
          <ChevronLeft className="size-4" />
        </Button>
      )}
      {!isToday ? (
        <Button variant="outline" size="sm" asChild>
          <Link href="/">Today</Link>
        </Button>
      ) : null}
      {hasNext ? (
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/?day=${dayNumber + 1}`} aria-label="Next day">
            <ChevronRight className="size-4" />
          </Link>
        </Button>
      ) : (
        <Button variant="ghost" size="icon" disabled aria-label="Next day">
          <ChevronRight className="size-4" />
        </Button>
      )}
    </nav>
  );
}
