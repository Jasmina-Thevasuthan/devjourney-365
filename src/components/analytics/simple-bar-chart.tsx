"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import type { TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";

export type BarDatum = { label: string; value: number; highlight?: boolean };

function makeTooltip(unit: string) {
  return function ChartTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
    if (!active || !payload?.length) return null;
    const point = payload[0].payload as BarDatum;
    return (
      <div className="rounded-lg border bg-popover px-3 py-2 text-sm shadow-md">
        <p className="font-medium text-popover-foreground">{point.label}</p>
        <p className="text-muted-foreground">
          {point.value} {unit}
        </p>
      </div>
    );
  };
}

export function SimpleBarChart({ data, unit = "", height = 200 }: { data: BarDatum[]; unit?: string; height?: number }) {
  if (data.length === 0 || data.every((d) => d.value === 0)) {
    return (
      <div className="flex h-[var(--h)] items-center justify-center text-sm text-muted-foreground" style={{ "--h": `${height}px` } as React.CSSProperties}>
        No data recorded yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
        <Tooltip content={makeTooltip(unit)} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={32}>
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.highlight ? "var(--primary)" : "color-mix(in oklch, var(--primary), transparent 35%)"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
