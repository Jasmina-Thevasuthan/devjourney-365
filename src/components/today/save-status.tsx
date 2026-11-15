"use client";

import * as React from "react";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/app/(dashboard)/daily/actions";

export type SaveState = { kind: "idle" } | { kind: "saving" } | { kind: "saved" } | { kind: "error"; message: string };

/**
 * Wraps a save so its outcome is always visible: "Saving…", then "Saved" or the real error.
 * Later saves win, so a slow earlier request can't overwrite the status of a newer one.
 */
export function useSaveStatus() {
  const [state, setState] = React.useState<SaveState>({ kind: "idle" });
  const latest = React.useRef(0);

  const run = React.useCallback(async (save: () => Promise<ActionResult>): Promise<boolean> => {
    const id = ++latest.current;
    setState({ kind: "saving" });
    let result: ActionResult;
    try {
      result = await save();
    } catch {
      result = { ok: false, error: "Couldn't reach the server. Check your connection and try again." };
    }
    if (id === latest.current) {
      setState(result.ok ? { kind: "saved" } : { kind: "error", message: result.error });
    }
    return result.ok;
  }, []);

  return { state, run };
}

export function SaveStatus({ state, className }: { state: SaveState; className?: string }) {
  if (state.kind === "idle") return null;
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1 text-xs",
        state.kind === "error" ? "text-destructive" : "text-muted-foreground",
        className
      )}
    >
      {state.kind === "saving" ? (
        <>
          <Loader2 className="size-3 animate-spin" /> Saving…
        </>
      ) : state.kind === "saved" ? (
        <>
          <Check className="size-3 text-success" /> Saved
        </>
      ) : (
        <>
          <AlertCircle className="size-3" /> {state.message}
        </>
      )}
    </span>
  );
}
