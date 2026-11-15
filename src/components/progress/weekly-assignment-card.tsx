"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Loader2, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ReflectionField } from "@/components/today/reflection-field";
import { SaveStatus, useSaveStatus } from "@/components/today/save-status";
import { UrlField } from "@/components/progress/url-field";
import { saveSubmissionFieldAction, submitForMentorReviewAction } from "@/app/(dashboard)/progress/actions";
import { GRADE_BAND_CLASSES, getGradeBand } from "@/lib/grading";
import { cn } from "@/lib/utils";
import type { WeeklyAssignment } from "@/lib/progress-data";

const STATUS_LABEL: Record<WeeklyAssignment["status"], string> = {
  not_started: "Not started",
  in_progress: "Draft",
  submitted: "Submitted",
  needs_revision: "Needs revision",
  passed: "Passed",
};

export function WeeklyAssignmentCard({
  assignment,
  mentorConfigured,
}: {
  assignment: WeeklyAssignment;
  mentorConfigured: boolean;
}) {
  const day = assignment.dayNumber;
  const { state, run } = useSaveStatus();
  const grading = state.kind === "saving";
  const graded = assignment.score !== null && (assignment.status === "passed" || assignment.status === "needs_revision");
  const band = assignment.score !== null ? getGradeBand(assignment.score) : null;

  const saveGithub = React.useCallback((v: string) => saveSubmissionFieldAction(day, "githubUrl", v), [day]);
  const saveDemo = React.useCallback((v: string) => saveSubmissionFieldAction(day, "demoUrl", v), [day]);
  const saveNotes = React.useCallback((v: string) => saveSubmissionFieldAction(day, "submissionNotes", v), [day]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">
            Day {day}: {assignment.title}
          </p>
          <Badge variant="outline" className="font-normal">
            {STATUS_LABEL[assignment.status]}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{assignment.description}</p>
        <p className="mt-2 flex items-start gap-2 text-sm">
          <Target className="mt-0.5 size-4 shrink-0 text-primary" />
          <span className="text-muted-foreground">
            <span className="font-medium text-foreground">Done when: </span>
            {assignment.deliverable}
          </span>
        </p>
        {assignment.completionCriteria.length > 0 ? (
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
              What the mentor checks ({assignment.completionCriteria.length})
            </summary>
            <ul className="mt-1.5 list-inside list-disc space-y-1 text-muted-foreground">
              {assignment.completionCriteria.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>

      {graded && band ? (
        <div
          className={cn(
            "rounded-lg border p-4",
            assignment.status === "needs_revision" ? "border-destructive/30 bg-destructive/5" : "border-success/30 bg-success/5"
          )}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-2xl font-semibold tabular-nums">{assignment.score}</span>
            <span className="text-sm text-muted-foreground">/ 100</span>
            <Badge variant="outline" className={cn("font-normal", GRADE_BAND_CLASSES[band])}>
              {band}
            </Badge>
          </div>
          {assignment.status === "needs_revision" ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-destructive">
              <AlertTriangle className="size-4" /> Revision task: work through the fixes below, then submit again.
            </p>
          ) : null}
          <p className="mt-2 text-sm whitespace-pre-wrap text-muted-foreground">{assignment.feedback}</p>
        </div>
      ) : null}

      {assignment.status !== "passed" ? (
        <>
          <UrlField
            id={`sub-github-${day}`}
            label="GitHub link"
            placeholder="https://github.com/you/devjourney-365"
            initialValue={assignment.githubUrl}
            onSave={saveGithub}
          />
          <UrlField
            id={`sub-demo-${day}`}
            label="Demo link (optional)"
            placeholder="https://…"
            initialValue={assignment.demoUrl}
            onSave={saveDemo}
          />
          <ReflectionField
            id={`sub-notes-${day}`}
            label="Notes for the mentor"
            placeholder="What you built and anything the mentor should look at. You can paste key code here too."
            initialValue={assignment.submissionNotes}
            onSave={saveNotes}
          />
          <div className="flex flex-col gap-2">
            <Button
              className="w-full gap-2 sm:w-fit"
              disabled={grading}
              onClick={() => run(() => submitForMentorReviewAction(day))}
            >
              {grading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              {grading
                ? "The mentor is reviewing your work…"
                : assignment.status === "needs_revision"
                  ? "Resubmit for mentor review"
                  : "Submit for mentor review"}
            </Button>
            {grading ? (
              <p className="text-xs text-muted-foreground">
                This usually takes under a minute — the mentor opens your links and checks each criterion.
              </p>
            ) : null}
            {!mentorConfigured ? (
              <p className="text-xs text-muted-foreground">
                The AI mentor needs an Anthropic API key: add <code>ANTHROPIC_API_KEY</code> to <code>.env.local</code> and
                restart the app.
              </p>
            ) : null}
            <SaveStatus state={state.kind === "saved" ? { kind: "idle" } : state} />
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          Passed. See every graded assignment in{" "}
          <Link href="/assignments" className="text-primary hover:underline">
            Assignments
          </Link>
          .
        </p>
      )}
    </div>
  );
}
