import Link from "next/link";
import { ArrowRight, Flame, CheckCircle2, Clock, TrendingUp, Trophy, BookOpenCheck, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/dashboard/stat-card";
import { ActivityHeatmap } from "@/components/dashboard/activity-heatmap";
import { WeeklyActivityChart } from "@/components/dashboard/weekly-activity-chart";
import { getPhaseForDay } from "@/config/phases";
import { formatLearningDate, PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";
import { getDashboardData } from "@/lib/dashboard-data";
import { getMotivationMessage } from "@/lib/motivation";
import { getDailyLearningData } from "@/lib/daily-learning-data";
import { DayTypeBadge } from "@/components/roadmap/day-badges";

// Reads live DB state and "today"'s date on every request — must never be statically cached.
export const dynamic = "force-dynamic";

function formatHours(minutes: number): string {
  const hours = minutes / 60;
  return `${hours % 1 === 0 ? hours : hours.toFixed(1)}h`;
}

export default async function OverviewPage() {
  const data = await getDashboardData();
  const { currentDayNumber, startDate } = data;
  const todayLearning = await getDailyLearningData(currentDayNumber);
  const today = data.last7Days[data.last7Days.length - 1]?.date ?? startDate;
  const phase = getPhaseForDay(currentDayNumber);
  const motivation = getMotivationMessage({
    currentDayNumber,
    daysCompleted: data.daysCompleted,
    currentStreak: data.currentStreak,
  });
  const weeklyRemainingMinutes = Math.max(data.weeklyTargetMinutes - data.weeklyMinutes, 0);

  return (
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden border-primary/15 bg-gradient-to-br from-primary/10 via-card to-card">
        <CardContent className="flex flex-col gap-6 py-8 sm:py-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <Badge variant="secondary" className="mb-3 gap-1.5">
              <Flame className="size-3.5 text-primary" /> Day {currentDayNumber} of {PROGRAM_LENGTH_DAYS}
            </Badge>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{motivation}</h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">{formatLearningDate(today)}</p>
            {phase ? (
              <p className="mt-4 text-sm text-foreground/80">
                You&apos;re in <span className="font-medium text-foreground">Phase {phase.number}: {phase.title}</span> —{" "}
                {phase.focus.toLowerCase()}.
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0">
            <Button asChild size="lg" className="gap-2">
              <Link href="/daily">
                Continue Learning <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={TrendingUp} label="Completion" value={`${data.completionPercent}%`} sublabel={`${data.daysCompleted} / ${PROGRAM_LENGTH_DAYS} days`} />
        <StatCard icon={CheckCircle2} label="Days Completed" value={String(data.daysCompleted)} />
        <StatCard icon={Flame} label="Current Streak" value={`${data.currentStreak}d`} />
        <StatCard icon={Trophy} label="Longest Streak" value={`${data.longestStreak}d`} />
        <StatCard icon={Clock} label="Total Learning Time" value={formatHours(data.totalMinutes)} />
        <StatCard icon={Clock} label="This Week" value={formatHours(data.weeklyMinutes)} sublabel={`of ${formatHours(data.weeklyTargetMinutes)} target`} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Weekly Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <WeeklyActivityChart data={data.last7Days} dailyTargetMinutes={data.dailyTargetMinutes} />
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {formatHours(data.weeklyMinutes)} of {formatHours(data.weeklyTargetMinutes)} this week
              </span>
              <span className="font-medium">{formatHours(weeklyRemainingMinutes)} remaining</span>
            </div>
            <Progress value={Math.min((data.weeklyMinutes / data.weeklyTargetMinutes) * 100, 100)} className="mt-2 h-1.5" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Learning Calendar</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityHeatmap heatmap={data.heatmap} startDate={startDate} dailyTargetMinutes={data.dailyTargetMinutes} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today&apos;s Learning</CardTitle>
          </CardHeader>
          <CardContent>
            {todayLearning.day ? (
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <BookOpenCheck className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <DayTypeBadge dayType={todayLearning.day.dayType} />
                  </div>
                  <p className="truncate text-sm font-medium">{todayLearning.day.topic}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {todayLearning.progress.completedTaskIndices.length} / {todayLearning.day.tasks.length} tasks
                    checked
                  </p>
                  <Button asChild size="sm" variant="outline" className="mt-3 gap-1.5">
                    <Link href="/daily">
                      Open Today&apos;s Plan <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Today&apos;s content hasn&apos;t been written yet — check the Roadmap for what&apos;s available.
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="flex items-start gap-3 py-6">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <ClipboardList className="size-4.5" />
            </span>
            <div>
              <p className="text-sm font-medium">Upcoming</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Upcoming assignments, assessments, and your LinkedIn publishing deadline arrive in Stage 6–7.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
