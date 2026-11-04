import { getDay, format } from "date-fns";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { DayActivity } from "@/lib/dashboard-data";

function intensityClass(day: DayActivity | null, dailyTargetMinutes: number): string {
  if (!day) return "bg-transparent";
  if (day.status === "not_started") return "bg-muted";
  if (day.status === "in_progress") return "bg-primary/35";
  // completed
  if (day.minutes >= dailyTargetMinutes) return "bg-primary";
  if (day.minutes >= dailyTargetMinutes * 0.5) return "bg-primary/70";
  return "bg-primary/45";
}

function statusLabel(status: DayActivity["status"]): string {
  if (status === "completed") return "Completed";
  if (status === "in_progress") return "In progress";
  return "Not started yet";
}

export function ActivityHeatmap({
  heatmap,
  startDate,
  dailyTargetMinutes,
}: {
  heatmap: DayActivity[];
  startDate: Date;
  dailyTargetMinutes: number;
}) {
  const firstWeekday = getDay(startDate);
  const cells: (DayActivity | null)[] = [...Array(firstWeekday).fill(null), ...heatmap];
  const weeks: (DayActivity | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-1 overflow-x-auto pb-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-col gap-1">
            {week.map((day, dayIndex) => (
              <Tooltip key={dayIndex}>
                <TooltipTrigger asChild>
                  <div
                    className={cn(
                      "size-3 rounded-[3px] border border-border/50",
                      intensityClass(day, dailyTargetMinutes)
                    )}
                    aria-label={
                      day
                        ? `Day ${day.dayNumber}, ${format(day.date, "MMM d")}: ${statusLabel(day.status)}`
                        : undefined
                    }
                  />
                </TooltipTrigger>
                {day ? (
                  <TooltipContent>
                    <p className="font-medium">
                      Day {day.dayNumber} · {format(day.date, "MMM d, yyyy")}
                    </p>
                    <p className="text-muted-foreground">
                      {statusLabel(day.status)}
                      {day.minutes > 0 ? ` · ${day.minutes} min` : ""}
                    </p>
                  </TooltipContent>
                ) : null}
              </Tooltip>
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex gap-1">
          <div className="size-3 rounded-[3px] border border-border/50 bg-muted" />
          <div className="size-3 rounded-[3px] border border-border/50 bg-primary/45" />
          <div className="size-3 rounded-[3px] border border-border/50 bg-primary/70" />
          <div className="size-3 rounded-[3px] border border-border/50 bg-primary" />
        </div>
        <span>More</span>
      </div>
    </div>
  );
}
