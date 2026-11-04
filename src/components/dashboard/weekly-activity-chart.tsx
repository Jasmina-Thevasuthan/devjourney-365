"use client";

import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import type { TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";

type DayPoint = { label: string; minutes: number; completed: boolean };

function CustomTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload as DayPoint;
  const hours = Math.floor(point.minutes / 60);
  const mins = point.minutes % 60;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-popover-foreground">{point.label}</p>
      <p className="text-muted-foreground">
        {point.minutes > 0 ? `${hours > 0 ? `${hours}h ` : ""}${mins}m studied` : "Nothing logged yet"}
      </p>
    </div>
  );
}

export function WeeklyActivityChart({
  data,
  dailyTargetMinutes,
}: {
  data: DayPoint[];
  dailyTargetMinutes: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} barCategoryGap={10} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
        />
        <ReferenceLine y={dailyTargetMinutes} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
        <Tooltip content={CustomTooltip} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
        <Bar dataKey="minutes" radius={[4, 4, 0, 0]} maxBarSize={28}>
          {data.map((entry, index) => (
            <Cell
              key={index}
              fill={
                entry.minutes === 0
                  ? "var(--muted)"
                  : entry.completed
                    ? "var(--primary)"
                    : "color-mix(in oklch, var(--primary), transparent 45%)"
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
