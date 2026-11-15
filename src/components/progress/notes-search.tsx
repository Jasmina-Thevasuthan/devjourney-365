"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { NoteEntry } from "@/lib/progress-data";

const RECENT_COUNT = 5;

/** Your daily "What did I learn / What was difficult" notes, searchable in one place. */
export function NotesSearch({ notes }: { notes: NoteEntry[] }) {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const matches = q
    ? notes.filter((n) => `${n.topic} ${n.learned} ${n.difficult} day ${n.dayNumber}`.toLowerCase().includes(q))
    : notes.slice(0, RECENT_COUNT);

  if (notes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No notes yet. Whatever you write under &ldquo;What did I learn today?&rdquo; on Today shows up here.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${notes.length} ${notes.length === 1 ? "day" : "days"} of notes`}
          className="pl-9"
          aria-label="Search your notes"
        />
      </div>
      {matches.length === 0 ? (
        <p className="text-sm text-muted-foreground">No notes match &ldquo;{query.trim()}&rdquo;.</p>
      ) : (
        <ul className="flex flex-col divide-y rounded-lg border">
          {matches.map((n) => (
            <li key={n.dayNumber} className="px-4 py-3">
              <Link href={`/?day=${n.dayNumber}`} className="text-sm font-medium hover:text-primary">
                Day {n.dayNumber} · {n.topic}
              </Link>
              {n.learned ? <p className="mt-1 line-clamp-3 text-sm whitespace-pre-wrap">{n.learned}</p> : null}
              {n.difficult ? (
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  <span className="font-medium">Difficult:</span> {n.difficult}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {!q && notes.length > RECENT_COUNT ? (
        <p className="text-xs text-muted-foreground">Showing the {RECENT_COUNT} most recent. Search to find older notes.</p>
      ) : null}
    </div>
  );
}
