"use client";

import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { toggleTaskAction, toggleExerciseAction } from "@/app/(dashboard)/daily/actions";

export function Checklist({
  dayNumber,
  kind,
  items,
  completedIndices,
}: {
  dayNumber: number;
  kind: "task" | "exercise";
  items: string[];
  completedIndices: number[];
}) {
  const [isPending, startTransition] = React.useTransition();
  const completedSet = React.useMemo(() => new Set(completedIndices), [completedIndices]);
  const toggleAction = kind === "task" ? toggleTaskAction : toggleExerciseAction;

  return (
    <ul className="flex flex-col gap-2">
      {items.map((item, index) => {
        const checked = completedSet.has(index);
        return (
          <li key={index} className="flex items-start gap-2.5">
            <Checkbox
              id={`item-${index}`}
              checked={checked}
              disabled={isPending}
              onCheckedChange={() => startTransition(() => toggleAction(dayNumber, index))}
              className="mt-0.5"
            />
            <label
              htmlFor={`item-${index}`}
              className={cn(
                "cursor-pointer text-sm leading-snug",
                checked ? "text-muted-foreground line-through" : "text-foreground"
              )}
            >
              {item}
            </label>
          </li>
        );
      })}
    </ul>
  );
}
