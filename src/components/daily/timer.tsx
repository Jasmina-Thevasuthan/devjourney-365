"use client";

import * as React from "react";
import { Play, Square, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { startTimerAction, stopTimerAction } from "@/app/(dashboard)/daily/actions";

function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function Timer({
  dayNumber,
  activeSession,
  actualMinutes,
}: {
  dayNumber: number;
  activeSession: { id: string; startedAt: string } | null;
  actualMinutes: number;
}) {
  const [isPending, startTransition] = React.useTransition();
  const [elapsedSeconds, setElapsedSeconds] = React.useState(() =>
    activeSession ? Math.floor((Date.now() - new Date(activeSession.startedAt).getTime()) / 1000) : 0
  );

  React.useEffect(() => {
    if (!activeSession) return;
    const startedAtMs = new Date(activeSession.startedAt).getTime();
    const tick = () => setElapsedSeconds(Math.floor((Date.now() - startedAtMs) / 1000));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  function handleStart() {
    startTransition(async () => {
      await startTimerAction(dayNumber);
    });
  }

  function handleStop() {
    startTransition(async () => {
      await stopTimerAction(dayNumber);
    });
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-6">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Clock className="size-4" /> Learning Timer
        </div>
        <p className="font-mono text-4xl font-semibold tabular-nums">
          {activeSession ? formatDuration(elapsedSeconds) : formatDuration(0)}
        </p>
        {activeSession ? (
          <Button size="lg" variant="outline" className="w-full gap-2" onClick={handleStop} disabled={isPending}>
            <Square className="size-4" /> Stop Timer
          </Button>
        ) : (
          <Button size="lg" className="w-full gap-2" onClick={handleStart} disabled={isPending}>
            <Play className="size-4" /> Start Timer
          </Button>
        )}
        <p className="text-xs text-muted-foreground">
          Logged today: {Math.floor(actualMinutes / 60)}h {actualMinutes % 60}m
        </p>
      </CardContent>
    </Card>
  );
}
