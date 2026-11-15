"use client";

import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { setTaskCheckedAction, setExerciseCheckedAction } from "@/app/(dashboard)/daily/actions";
import { SaveStatus, useSaveStatus } from "@/components/today/save-status";

/**
 * Saves the moment an item is ticked. The tick shows instantly; if the save fails the box
 * flips back and the real error is shown, so the screen never claims something that isn't saved.
 */
export function Checklist({
  dayNumber,
  kind,
  items,
  completedIndices,
  onCountChange,
}: {
  dayNumber: number;
  kind: "task" | "exercise";
  items: string[];
  completedIndices: number[];
  onCountChange?: (checked: number) => void;
}) {
  // The parent re-mounts this per day (keyed by day number), so local state is the source of
  // truth for the screen once loaded; each tick is saved to the server individually.
  const [checked, setChecked] = React.useState(() => new Set(completedIndices));
  const checkedRef = React.useRef(checked);
  const { state, run } = useSaveStatus();
  const save = kind === "task" ? setTaskCheckedAction : setExerciseCheckedAction;

  function apply(index: number, on: boolean) {
    const copy = new Set(checkedRef.current);
    if (on) copy.add(index);
    else copy.delete(index);
    checkedRef.current = copy;
    setChecked(copy);
    onCountChange?.(copy.size);
  }

  async function toggle(index: number, next: boolean) {
    apply(index, next);
    const ok = await run(() => save(dayNumber, index, next));
    if (!ok) apply(index, !next);
  }

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-2.5">
        {items.map((item, index) => {
          const isChecked = checked.has(index);
          const id = `${kind}-${dayNumber}-${index}`;
          return (
            <li key={index} className="flex items-start gap-2.5">
              <Checkbox
                id={id}
                checked={isChecked}
                onCheckedChange={(value) => toggle(index, value === true)}
                className="mt-0.5"
              />
              <label
                htmlFor={id}
                className={cn(
                  "cursor-pointer text-sm leading-snug",
                  isChecked ? "text-muted-foreground line-through" : "text-foreground"
                )}
              >
                {item}
              </label>
            </li>
          );
        })}
      </ul>
      <SaveStatus state={state} />
    </div>
  );
}
