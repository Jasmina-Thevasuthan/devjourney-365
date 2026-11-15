"use client";

import * as React from "react";
import { Pause, Play, Square, Timer as TimerIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { startTimerAction, stopTimerAction } from "@/app/(dashboard)/daily/actions";
import { SaveStatus, useSaveStatus } from "@/components/today/save-status";

function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
  return `${m}m`;
}

/**
 * Optional study timer. Pause and Stop both end the running session and record only its real
 * elapsed time; Resume starts a new session that adds to the same day. Nothing here is required
 * to complete a day, and the timer never ticks off tasks by itself.
 */
export function Timer({
  dayNumber,
  activeSession,
  actualMinutes,
  targetMinutes,
}: {
  dayNumber: number;
  activeSession: { id: string; startedAt: string } | null;
  actualMinutes: number;
  targetMinutes?: number;
}) {
  const { state, run } = useSaveStatus();
  const [busy, setBusy] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);

  React.useEffect(() => {
    if (!activeSession) return;
    const startedAtMs = new Date(activeSession.startedAt).getTime();
    const tick = () => setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startedAtMs) / 1000)));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  async function act(action: typeof startTimerAction, after?: () => void) {
    setBusy(true);
    const ok = await run(() => action(dayNumber));
    if (ok) after?.();
    setBusy(false);
  }

  const running = Boolean(activeSession);
  const paused = !running && actualMinutes > 0 && !stopped;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border px-4 py-3">
      <TimerIcon className="size-4 text-muted-foreground" />
      <div className="flex min-w-0 flex-col">
        <span className="text-xs text-muted-foreground">Study timer (optional)</span>
        <span className="font-mono text-sm font-medium tabular-nums">
          {running ? formatDuration(elapsedSeconds) : paused ? "Paused" : "Not running"}
          <span className="ml-2 font-sans text-xs font-normal text-muted-foreground">
            · {formatMinutes(actualMinutes)}
            {targetMinutes ? ` of ${formatMinutes(targetMinutes)}` : ""} logged
          </span>
        </span>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <SaveStatus state={state.kind === "saved" ? { kind: "idle" } : state} />
        {running ? (
          <>
            <Button size="sm" variant="outline" className="gap-1.5" disabled={busy} onClick={() => act(stopTimerAction)}>
              <Pause className="size-3.5" /> Pause
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="gap-1.5"
              disabled={busy}
              onClick={() => act(stopTimerAction, () => setStopped(true))}
            >
              <Square className="size-3.5" /> Stop
            </Button>
          </>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5"
            disabled={busy}
            onClick={() => act(startTimerAction, () => setStopped(false))}
          >
            <Play className="size-3.5" /> {paused ? "Resume" : "Start"}
          </Button>
        )}
      </div>
    </div>
  );
}
