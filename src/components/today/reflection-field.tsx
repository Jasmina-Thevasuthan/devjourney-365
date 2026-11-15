"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SaveStatus, useSaveStatus } from "@/components/today/save-status";
import type { ActionResult } from "@/app/(dashboard)/daily/actions";

const AUTOSAVE_DELAY_MS = 1200;

/**
 * A short note that saves itself: about a second after you stop typing, and again when you
 * leave the field. Nothing is sent if the text hasn't changed since the last successful save.
 */
export function ReflectionField({
  id,
  label,
  placeholder,
  initialValue,
  onSave,
}: {
  id: string;
  label: string;
  placeholder: string;
  initialValue: string;
  onSave: (value: string) => Promise<ActionResult>;
}) {
  const [value, setValue] = React.useState(initialValue);
  const lastSaved = React.useRef(initialValue);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const { state, run } = useSaveStatus();

  const flush = React.useCallback(
    async (text: string) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      if (text === lastSaved.current) return;
      const ok = await run(() => onSave(text));
      if (ok) lastSaved.current = text;
    },
    [onSave, run]
  );

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <SaveStatus state={state} />
      </div>
      <Textarea
        id={id}
        value={value}
        rows={3}
        placeholder={placeholder}
        onChange={(e) => {
          const text = e.target.value;
          setValue(text);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => flush(text), AUTOSAVE_DELAY_MS);
        }}
        onBlur={() => flush(value)}
      />
    </div>
  );
}
