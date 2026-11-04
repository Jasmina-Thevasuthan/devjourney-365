"use client";

import * as React from "react";
import { Plus, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { JournalEntrySheet } from "@/components/journal/journal-entry-sheet";
import { PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";
import type { JournalEntry } from "@/lib/journal-data";

export function JournalExplorer({
  entries,
  currentDayNumber,
  existingDays,
  dayTopics,
}: {
  entries: JournalEntry[];
  currentDayNumber: number;
  existingDays: number[];
  dayTopics: [number, string][];
}) {
  const [search, setSearch] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [newDay, setNewDay] = React.useState(String(currentDayNumber));
  const [selectedDay, setSelectedDay] = React.useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const existingSet = React.useMemo(() => new Set(existingDays), [existingDays]);
  const topicByDay = React.useMemo(() => new Map(dayTopics), [dayTopics]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.topic.toLowerCase().includes(q) ||
        e.notes.toLowerCase().includes(q) ||
        e.keyConcepts.toLowerCase().includes(q) ||
        e.challenges.toLowerCase().includes(q)
    );
  }, [entries, search]);

  const selectedEntry = React.useMemo(() => entries.find((e) => e.dayNumber === selectedDay) ?? null, [entries, selectedDay]);
  const selectedTopic = selectedEntry?.topic ?? (selectedDay !== null ? (topicByDay.get(selectedDay) ?? "") : "");

  function openDay(day: number) {
    setSelectedDay(day);
    setSheetOpen(true);
  }

  function handleCreate() {
    const day = parseInt(newDay, 10);
    if (!Number.isFinite(day) || day < 1 || day > PROGRAM_LENGTH_DAYS) return;
    setDialogOpen(false);
    openDay(day);
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search entries..." className="pl-9" />
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="size-4" /> New Entry
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Journal Entry</DialogTitle>
            </DialogHeader>
            <div>
              <label htmlFor="journal-day" className="text-sm text-muted-foreground">
                Day number
              </label>
              <Input
                id="journal-day"
                type="number"
                min={1}
                max={PROGRAM_LENGTH_DAYS}
                value={newDay}
                onChange={(e) => setNewDay(e.target.value)}
                className="mt-1"
              />
              {existingSet.has(parseInt(newDay, 10)) ? (
                <p className="mt-1 text-xs text-warning">An entry for this day already exists — it will open for editing.</p>
              ) : null}
            </div>
            <DialogFooter>
              <Button onClick={handleCreate}>Open</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            {entries.length === 0 ? "No journal entries yet. Start with today." : "No entries match your search."}
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((entry) => (
            <button
              key={entry.id}
              onClick={() => openDay(entry.dayNumber)}
              className="flex flex-col gap-1 rounded-lg border bg-card px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-accent/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">
                  Day {entry.dayNumber} · {entry.topic}
                </span>
                {entry.confidenceScore ? (
                  <Badge variant="outline" className="font-normal">
                    Confidence {entry.confidenceScore}/5
                  </Badge>
                ) : null}
              </div>
              {entry.notes ? <p className="line-clamp-2 text-sm text-muted-foreground">{entry.notes}</p> : null}
            </button>
          ))}
        </div>
      )}

      <JournalEntrySheet
        key={selectedDay}
        dayNumber={selectedDay}
        topic={selectedTopic}
        entry={selectedEntry}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </>
  );
}
