"use client";

import * as React from "react";
import Image from "next/image";
import { Loader2, Sparkles, Undo2, Upload, X } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { DayTypeBadge, DifficultyBadge } from "@/components/roadmap/day-badges";
import { SubmissionStatusBadge } from "@/components/assignments/status-badge";
import { getGradeBand, GRADE_BAND_CLASSES } from "@/lib/grading";
import {
  saveSubmissionDraftAction,
  withdrawSubmissionAction,
  uploadAssignmentScreenshotAction,
  removeAssignmentScreenshotAction,
} from "@/app/(dashboard)/assignments/actions";
import { submitForMentorReviewAction } from "@/app/(dashboard)/progress/actions";
import type { AssignmentDetail } from "@/lib/assignments-data";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

function screenshotUrl(path: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/screenshots/${path}`;
}

export function AssignmentDetailSheet({
  assignment,
  open,
  onOpenChange,
}: {
  assignment: AssignmentDetail | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = React.useTransition();
  const [githubUrl, setGithubUrl] = React.useState(assignment?.githubUrl ?? "");
  const [demoUrl, setDemoUrl] = React.useState(assignment?.demoUrl ?? "");
  const [notes, setNotes] = React.useState(assignment?.submissionNotes ?? "");
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (!assignment) return null;

  const graded = assignment.score !== null;
  const band = graded ? getGradeBand(assignment.score!) : null;

  // Grades only come from the AI mentor evaluating the submitted work (no self-scoring).
  function handleMentorReview() {
    setSubmitError(null);
    startTransition(async () => {
      if (!assignment) return;
      try {
        await saveSubmissionDraftAction(assignment.dayNumber, { githubUrl, demoUrl, submissionNotes: notes });
        const result = await submitForMentorReviewAction(assignment.dayNumber);
        if (!result.ok) setSubmitError(result.error);
      } catch (err) {
        setSubmitError(err instanceof Error ? err.message : "Could not submit.");
      }
    });
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !assignment) return;
    const formData = new FormData();
    formData.append("file", file);
    startTransition(async () => {
      await uploadAssignmentScreenshotAction(assignment.dayNumber, formData);
    });
    event.target.value = "";
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="gap-3 border-b">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Day {assignment.dayNumber}</Badge>
            <DayTypeBadge dayType={assignment.dayType} />
            <DifficultyBadge difficulty={assignment.difficulty} />
            <Badge variant="outline" className="font-normal">{assignment.category}</Badge>
            <SubmissionStatusBadge status={assignment.status} />
          </div>
          <SheetTitle className="text-left text-lg">{assignment.assignmentTitle}</SheetTitle>
          <SheetDescription className="text-left">{assignment.topic}</SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-6 px-4 pb-8 pt-2 sm:px-6">
            <div>
              <h3 className="text-sm font-semibold">Instructions</h3>
              <p className="mt-2 text-sm text-muted-foreground">{assignment.assignmentDescription}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold">Expected deliverable</h3>
              <p className="mt-2 text-sm text-muted-foreground">{assignment.deliverable}</p>
            </div>

            {assignment.completionCriteria.length > 0 ? (
              <div>
                <h3 className="text-sm font-semibold">Acceptance Criteria</h3>
                <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
                  {assignment.completionCriteria.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <Separator />

            <div>
              <h3 className="text-sm font-semibold">Your Submission</h3>
              <div className="mt-3 flex flex-col gap-3">
                <div>
                  <Label htmlFor="assignment-github" className="text-xs text-muted-foreground">
                    GitHub URL
                  </Label>
                  <Input
                    id="assignment-github"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    onBlur={() =>
                      startTransition(() => saveSubmissionDraftAction(assignment.dayNumber, { githubUrl }))
                    }
                    placeholder="https://github.com/you/repo"
                    disabled={isPending}
                  />
                </div>
                <div>
                  <Label htmlFor="assignment-demo" className="text-xs text-muted-foreground">
                    Demo URL
                  </Label>
                  <Input
                    id="assignment-demo"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    onBlur={() => startTransition(() => saveSubmissionDraftAction(assignment.dayNumber, { demoUrl }))}
                    placeholder="https://your-demo.vercel.app"
                    disabled={isPending}
                  />
                </div>
                <div>
                  <Label htmlFor="assignment-notes" className="text-xs text-muted-foreground">
                    Submission Notes
                  </Label>
                  <Textarea
                    id="assignment-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    onBlur={() =>
                      startTransition(() => saveSubmissionDraftAction(assignment.dayNumber, { submissionNotes: notes }))
                    }
                    placeholder="What did you build? How did you solve it?"
                    rows={3}
                    disabled={isPending}
                  />
                </div>

                {assignment.screenshotPaths.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {assignment.screenshotPaths.map((path) => (
                      <div key={path} className="group relative aspect-square overflow-hidden rounded-lg border">
                        <a href={screenshotUrl(path)} target="_blank" rel="noopener noreferrer">
                          <Image
                            src={screenshotUrl(path)}
                            alt="Submission screenshot"
                            fill
                            sizes="120px"
                            className="object-cover"
                            unoptimized
                          />
                        </a>
                        <button
                          onClick={() =>
                            startTransition(() => removeAssignmentScreenshotAction(assignment.dayNumber, path))
                          }
                          className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-background/90 text-foreground opacity-0 shadow transition-opacity group-hover:opacity-100"
                          aria-label="Remove screenshot"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="w-fit gap-2"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isPending}
                >
                  <Upload className="size-3.5" /> Upload Screenshot
                </Button>

                {submitError ? <p className="text-sm text-destructive">{submitError}</p> : null}

                {assignment.status !== "passed" ? (
                  <div className="flex flex-col gap-1.5">
                    <Button className="w-fit gap-2" onClick={handleMentorReview} disabled={isPending}>
                      {isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                      {isPending
                        ? "Working…"
                        : assignment.status === "not_started" || assignment.status === "in_progress"
                          ? "Submit for mentor review"
                          : "Ask the mentor to review again"}
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      The AI mentor opens your links and grades the actual work against the criteria above.
                    </p>
                  </div>
                ) : null}
                {assignment.status === "submitted" || assignment.status === "needs_revision" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-fit gap-2"
                    onClick={() => startTransition(() => withdrawSubmissionAction(assignment.dayNumber))}
                    disabled={isPending}
                  >
                    <Undo2 className="size-3.5" /> Withdraw &amp; Edit
                  </Button>
                ) : null}
              </div>
            </div>

            {graded && band ? (
              <>
                <Separator />
                <div>
                  <h3 className="text-sm font-semibold">Mentor grade</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    90–100 Excellent · 80–89 Strong · 70–79 Acceptable · Below 70 Needs Revision
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-2xl font-semibold tabular-nums">{assignment.score}</span>
                    <span className="text-sm text-muted-foreground">/ 100</span>
                    <Badge variant="outline" className={GRADE_BAND_CLASSES[band]}>
                      {band}
                    </Badge>
                  </div>
                  {assignment.feedback ? (
                    <p className="mt-3 text-sm whitespace-pre-wrap text-muted-foreground">{assignment.feedback}</p>
                  ) : null}
                </div>
              </>
            ) : null}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
