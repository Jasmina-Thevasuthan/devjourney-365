import Link from "next/link";
import { ChevronLeft, ChevronRight, Clock, ExternalLink, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DayTypeBadge, DifficultyBadge } from "@/components/roadmap/day-badges";
import { Timer } from "@/components/daily/timer";
import { Checklist } from "@/components/daily/checklist";
import { ProgressPanel } from "@/components/daily/progress-panel";
import { getDailyLearningData } from "@/lib/daily-learning-data";
import { getCurrentDayNumber, getDateForDay, formatLearningDate, PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";
import { getPhaseForDay } from "@/config/phases";

export const dynamic = "force-dynamic";

const TIME_ALLOCATION = [
  { label: "Learning", minutes: 45 },
  { label: "Coding", minutes: 75 },
  { label: "Problem Solving", minutes: 30 },
  { label: "Project & Docs", minutes: 30 },
];

export default async function DailyLearningPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  const params = await searchParams;
  const requestedDay = params.day ? parseInt(params.day, 10) : getCurrentDayNumber();
  const dayNumber = Math.min(Math.max(Number.isFinite(requestedDay) ? requestedDay : 1, 1), PROGRAM_LENGTH_DAYS);

  const data = await getDailyLearningData(dayNumber);
  const phase = getPhaseForDay(dayNumber);
  const date = getDateForDay(dayNumber);

  if (!data.day) {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Day {dayNumber}</h1>
          <DayNav dayNumber={dayNumber} hasPrev={data.hasPrevDay} hasNext={data.hasNextDay} />
        </div>
        <Card className="border-dashed">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            This day&apos;s content hasn&apos;t been written yet. Check the{" "}
            <Link href="/roadmap" className="text-primary hover:underline">
              Roadmap
            </Link>{" "}
            to see which days are available.
          </CardContent>
        </Card>
      </div>
    );
  }

  const { day, progress } = data;
  const tasksChecked = progress.completedTaskIndices.length;
  const exercisesChecked = progress.completedExerciseIndices.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Day {dayNumber}</Badge>
            <DayTypeBadge dayType={day.dayType} />
            <DifficultyBadge difficulty={day.difficulty} />
            {phase ? <Badge variant="outline">Phase {phase.number}: {phase.title}</Badge> : null}
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{day.topic}</h1>
          {day.subtopic ? <p className="mt-1 text-sm text-muted-foreground">{day.subtopic}</p> : null}
          <p className="mt-1 text-sm text-muted-foreground">{formatLearningDate(date)}</p>
        </div>
        <DayNav dayNumber={dayNumber} hasPrev={data.hasPrevDay} hasNext={data.hasNextDay} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Learning Objectives</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
                {day.objectives.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Concepts to Understand</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
                {day.concepts.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <span>Tasks</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {tasksChecked}/{day.tasks.length}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Checklist
                dayNumber={dayNumber}
                kind="task"
                items={day.tasks}
                completedIndices={progress.completedTaskIndices}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <span>Coding Exercises</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {exercisesChecked}/{day.exercises.length}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Checklist
                dayNumber={dayNumber}
                kind="exercise"
                items={day.exercises}
                completedIndices={progress.completedExerciseIndices}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Assignment</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium">{day.assignmentTitle}</p>
              <p className="mt-1.5 text-sm text-muted-foreground">{day.assignmentDescription}</p>
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-accent/40 p-3">
                <Target className="mt-0.5 size-4 shrink-0 text-accent-foreground" />
                <div>
                  <p className="text-xs font-medium text-accent-foreground">Expected deliverable</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{day.deliverable}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {day.resources.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Study Resources</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5 text-sm">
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
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="flex flex-col gap-4">
          <Timer dayNumber={dayNumber} activeSession={data.activeSession} actualMinutes={progress.actualMinutes} />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="size-4" /> Suggested Time ({day.estimatedMinutes} min)
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {TIME_ALLOCATION.map((block) => (
                <div key={block.label} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{block.label}</span>
                  <span className="font-medium">{block.minutes} min</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <ProgressPanel
            dayNumber={dayNumber}
            progress={progress}
            tasksChecked={tasksChecked}
            tasksTotal={day.tasks.length}
          />
        </div>
      </div>
    </div>
  );
}

function DayNav({ dayNumber, hasPrev, hasNext }: { dayNumber: number; hasPrev: boolean; hasNext: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      {hasPrev ? (
        <Button variant="outline" size="icon" asChild>
          <Link href={`/daily?day=${dayNumber - 1}`}>
            <ChevronLeft className="size-4" />
          </Link>
        </Button>
      ) : (
        <Button variant="outline" size="icon" disabled>
          <ChevronLeft className="size-4" />
        </Button>
      )}
      <Button variant="outline" size="sm" asChild>
        <Link href="/daily">Today</Link>
      </Button>
      {hasNext ? (
        <Button variant="outline" size="icon" asChild>
          <Link href={`/daily?day=${dayNumber + 1}`}>
            <ChevronRight className="size-4" />
          </Link>
        </Button>
      ) : (
        <Button variant="outline" size="icon" disabled>
          <ChevronRight className="size-4" />
        </Button>
      )}
    </div>
  );
}
