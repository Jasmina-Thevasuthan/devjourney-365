import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TodayView } from "@/components/today/today-view";
import { getDailyLearningData } from "@/lib/daily-learning-data";
import { getLearnerStartDate, getProfile } from "@/lib/profile-data";
import {
  formatLearningDate,
  getCurrentDayNumber,
  getDateForDay,
  hasProgramStarted,
  PROGRAM_LENGTH_DAYS,
} from "@/lib/learning-date";
import { getPhaseForDay } from "@/config/phases";

// Reads live progress and "today"'s date on every request — must never be statically cached.
export const dynamic = "force-dynamic";

/** Today: the one page needed every day. `/?day=N` opens any other day in the same layout. */
export default async function TodayPage({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  const params = await searchParams;
  const startDate = await getLearnerStartDate();
  const currentDayNumber = getCurrentDayNumber(startDate);

  const requested = params.day ? parseInt(params.day, 10) : currentDayNumber;
  const dayNumber = Math.min(Math.max(Number.isFinite(requested) ? requested : currentDayNumber, 1), PROGRAM_LENGTH_DAYS);

  const [data, profile] = await Promise.all([getDailyLearningData(dayNumber), getProfile()]);
  const phase = getPhaseForDay(dayNumber);

  if (!data.day) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Day {dayNumber}</h1>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-start gap-3 py-8 text-sm text-muted-foreground">
            <p>
              The lesson for this day isn&apos;t in the database yet. If you just set up the app, run{" "}
              <code className="rounded bg-muted px-1 py-0.5">npm run db:seed</code> to load the curriculum.
            </p>
            {dayNumber !== currentDayNumber ? (
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <Link href="/">
                  <ChevronLeft className="size-3.5" /> Back to today
                </Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <TodayView
      key={dayNumber}
      day={data.day}
      progress={data.progress}
      activeSession={data.activeSession}
      currentDayNumber={currentDayNumber}
      phaseLabel={phase ? `Phase ${phase.number} · ${phase.title}` : null}
      dateLabel={formatLearningDate(getDateForDay(dayNumber, startDate))}
      hasPrevDay={data.hasPrevDay}
      hasNextDay={data.hasNextDay}
      dailyTargetMinutes={profile.dailyTargetMinutes}
      programStarted={hasProgramStarted(startDate)}
    />
  );
}
