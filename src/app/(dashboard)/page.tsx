import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NAV_ITEMS } from "@/config/nav";
import { getPhaseForDay } from "@/config/phases";
import { getCurrentDayNumber, getDateForDay, formatLearningDate, PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";

export default function OverviewPage() {
  const dayNumber = getCurrentDayNumber();
  const today = getDateForDay(dayNumber);
  const phase = getPhaseForDay(dayNumber);
  const secondaryNavItems = NAV_ITEMS.filter((item) => item.href !== "/");

  return (
    <div className="flex flex-col gap-8">
      <Card className="overflow-hidden border-primary/15 bg-gradient-to-br from-primary/10 via-card to-card">
        <CardContent className="flex flex-col gap-6 py-8 sm:py-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <Badge variant="secondary" className="mb-3 gap-1.5">
              <Flame className="size-3.5 text-primary" /> Day {dayNumber} of {PROGRAM_LENGTH_DAYS}
            </Badge>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Welcome back. Let&apos;s build today.</h1>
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

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted-foreground">Explore your dashboard</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {secondaryNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <Card className="h-full transition-colors hover:border-primary/40 hover:bg-accent/40">
                  <CardContent className="flex items-start gap-3 py-5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Icon className="size-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <Card className="border-dashed">
        <CardContent className="py-6">
          <p className="text-sm text-muted-foreground">
            Statistics, the activity heatmap, and weekly progress charts will appear here once the curriculum and
            progress tracking are connected (Stage 3). Nothing here is invented — stats will only ever reflect work
            you&apos;ve actually recorded.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
