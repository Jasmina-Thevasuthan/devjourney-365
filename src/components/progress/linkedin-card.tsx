"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, RefreshCw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SaveStatus, useSaveStatus } from "@/components/today/save-status";
import { saveLinkedInDraftAction } from "@/app/(dashboard)/progress/actions";
import { buildWeeklyLinkedInDraft } from "@/lib/linkedin-weekly-draft";
import type { LinkedInEra } from "@/config/linkedin-content-plan";
import type { LinkedInFacts } from "@/lib/progress-data";
import type { LinkedInPostStatus } from "@/lib/linkedin-data";

const STATUS_LABEL: Record<LinkedInPostStatus, string> = {
  idea: "Not drafted yet",
  draft: "Draft saved",
  ready_to_publish: "Ready to publish",
  published: "Published",
};

export function LinkedInCard({
  era,
  status,
  savedDraft,
  facts,
  ownWords,
}: {
  era: LinkedInEra | null;
  status: LinkedInPostStatus;
  savedDraft: string;
  facts: LinkedInFacts;
  ownWords: { learned: string; built: string };
}) {
  const generated = React.useMemo(() => buildWeeklyLinkedInDraft(era, facts, ownWords), [era, facts, ownWords]);
  const [text, setText] = React.useState(savedDraft || generated);
  const [copied, setCopied] = React.useState(false);
  const { state, run } = useSaveStatus();
  const week = facts.weekNumber;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {era ? (
        <div className="text-sm">
          <p className="font-medium">{era.titlePattern.replaceAll("{week}", String(week))}</p>
          <p className="mt-0.5 text-muted-foreground">{era.angle}</p>
          {era.uploadIdea ? <p className="mt-0.5 text-xs text-muted-foreground">Image idea: {era.uploadIdea}</p> : null}
        </div>
      ) : null}
      <p className="text-xs text-muted-foreground">
        {STATUS_LABEL[status]} · Built only from what you actually recorded: completed days, logged time, passed
        assignments and your own review answers. Edit it before you post.
      </p>
      <Textarea
        aria-label={`LinkedIn post for week ${week}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        className="font-mono text-xs leading-relaxed sm:text-sm"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" className="gap-1.5" onClick={() => run(() => saveLinkedInDraftAction(week, text))}>
          <Save className="size-3.5" /> Save draft
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5" onClick={copy}>
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
        </Button>
        <Button size="sm" variant="ghost" className="gap-1.5" onClick={() => setText(generated)}>
          <RefreshCw className="size-3.5" /> Rebuild from my progress
        </Button>
        <SaveStatus state={state} />
      </div>
      <p className="text-xs text-muted-foreground">
        After posting, mark it published (with its link) in{" "}
        <Link href="/linkedin" className="text-primary hover:underline">
          LinkedIn Studio
        </Link>
        .
      </p>
    </div>
  );
}
