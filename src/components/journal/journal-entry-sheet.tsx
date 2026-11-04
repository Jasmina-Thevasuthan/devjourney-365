"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { saveJournalEntryAction, deleteJournalEntryAction, type JournalFields } from "@/app/(dashboard)/journal/actions";
import type { JournalEntry } from "@/lib/journal-data";

const FIELDS: { key: keyof JournalFields; label: string; placeholder: string }[] = [
  { key: "notes", label: "Notes", placeholder: "General notes about today..." },
  { key: "keyConcepts", label: "Key Concepts", placeholder: "The concepts that mattered most today..." },
  { key: "challenges", label: "Challenges", placeholder: "What was hard?" },
  { key: "mistakes", label: "Mistakes", placeholder: "What went wrong, and why?" },
  { key: "solutions", label: "Solutions", placeholder: "How did you fix it?" },
  { key: "aiAssistance", label: "AI Assistance", placeholder: "What did AI help with, specifically?" },
  { key: "independentWork", label: "Independent Work", placeholder: "What did you solve on your own?" },
  { key: "tomorrowPlan", label: "Tomorrow's Plan", placeholder: "What's next?" },
];

export function JournalEntrySheet({
  dayNumber,
  topic,
  entry,
  open,
  onOpenChange,
}: {
  dayNumber: number | null;
  topic: string;
  entry: JournalEntry | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = React.useTransition();
  const [values, setValues] = React.useState<JournalFields>(() => ({
    notes: entry?.notes ?? "",
    keyConcepts: entry?.keyConcepts ?? "",
    challenges: entry?.challenges ?? "",
    mistakes: entry?.mistakes ?? "",
    solutions: entry?.solutions ?? "",
    aiAssistance: entry?.aiAssistance ?? "",
    independentWork: entry?.independentWork ?? "",
    confidenceScore: entry?.confidenceScore ?? null,
    tomorrowPlan: entry?.tomorrowPlan ?? "",
  }));

  if (dayNumber === null) return null;

  function save() {
    if (dayNumber === null) return;
    startTransition(() => saveJournalEntryAction(dayNumber, values));
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b">
          <SheetTitle className="text-left text-lg">Day {dayNumber} Journal Entry</SheetTitle>
          <SheetDescription className="text-left">{topic}</SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-5 px-4 pb-8 pt-2 sm:px-6">
            <div>
              <Label className="text-sm font-semibold">Confidence</Label>
              <div className="mt-2 flex gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => {
                      setValues((v) => ({ ...v, confidenceScore: rating }));
                      startTransition(() => saveJournalEntryAction(dayNumber, { ...values, confidenceScore: rating }));
                    }}
                    disabled={isPending}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg border text-sm font-medium transition-colors",
                      values.confidenceScore === rating
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:border-primary/40"
                    )}
                  >
                    {rating}
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {FIELDS.map((f) => (
              <div key={f.key}>
                <Label htmlFor={f.key} className="text-sm font-semibold">
                  {f.label}
                </Label>
                <Textarea
                  id={f.key}
                  className="mt-2"
                  rows={3}
                  value={values[f.key] as string}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                  onBlur={save}
                  placeholder={f.placeholder}
                  disabled={isPending}
                />
              </div>
            ))}

            {entry ? (
              <Button
                variant="outline"
                size="sm"
                className="w-fit gap-2 text-destructive hover:text-destructive"
                onClick={() => {
                  startTransition(() => deleteJournalEntryAction(entry.id));
                  onOpenChange(false);
                }}
              >
                <Trash2 className="size-3.5" /> Delete Entry
              </Button>
            ) : null}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
