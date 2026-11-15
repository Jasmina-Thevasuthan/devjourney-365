"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SaveStatus, useSaveStatus } from "@/components/today/save-status";
import type { ActionResult } from "@/app/(dashboard)/daily/actions";

/** A single link input that saves when you leave it or press Enter. */
export function UrlField({
  id,
  label,
  placeholder,
  initialValue,
  onSave,
  disabled,
}: {
  id: string;
  label: string;
  placeholder: string;
  initialValue: string;
  onSave: (value: string) => Promise<ActionResult>;
  disabled?: boolean;
}) {
  const [value, setValue] = React.useState(initialValue);
  const lastSaved = React.useRef(initialValue);
  const { state, run } = useSaveStatus();

  async function save() {
    if (value === lastSaved.current) return;
    const ok = await run(() => onSave(value));
    if (ok) lastSaved.current = value;
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        <SaveStatus state={state} />
      </div>
      <Input
        id={id}
        type="url"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
        }}
      />
    </div>
  );
}
