"use client";

import * as React from "react";
import Image from "next/image";
import { CheckCircle2, RotateCcw, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import {
  saveNotesAction,
  saveBlockersAction,
  saveGithubUrlAction,
  setConfidenceAction,
  markCompleteAction,
  reopenDayAction,
  uploadScreenshotAction,
  removeScreenshotAction,
} from "@/app/(dashboard)/daily/actions";
import type { DailyLearningProgress } from "@/lib/daily-learning-data";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

function screenshotUrl(path: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/screenshots/${path}`;
}

export function ProgressPanel({
  dayNumber,
  progress,
  tasksChecked,
  tasksTotal,
}: {
  dayNumber: number;
  progress: DailyLearningProgress;
  tasksChecked: number;
  tasksTotal: number;
}) {
  const [isPending, startTransition] = React.useTransition();
  const [notes, setNotes] = React.useState(progress.notes);
  const [blockers, setBlockers] = React.useState(progress.blockers);
  const [githubUrl, setGithubUrl] = React.useState(progress.githubUrl);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const isCompleted = progress.status === "completed";

  function handleConfidence(rating: number) {
    startTransition(() => setConfidenceAction(dayNumber, rating));
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    startTransition(async () => {
      await uploadScreenshotAction(dayNumber, formData);
    });
    event.target.value = "";
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardContent className="flex flex-col gap-3 py-5">
          {isCompleted ? (
            <>
              <Badge variant="secondary" className="w-fit gap-1.5 text-success">
                <CheckCircle2 className="size-3.5" /> Day Completed
              </Badge>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => startTransition(() => reopenDayAction(dayNumber))}
                disabled={isPending}
              >
                <RotateCcw className="size-3.5" /> Reopen Day
              </Button>
            </>
          ) : (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button className="gap-2" disabled={isPending}>
                  <CheckCircle2 className="size-4" /> Mark Day Complete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Mark Day {dayNumber} complete?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {tasksTotal > 0
                      ? `You've checked ${tasksChecked} of ${tasksTotal} tasks. `
                      : ""}
                    This is a deliberate step — finishing the timer alone never completes a day.
                    Only mark it complete if you&apos;ve genuinely done the work.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Not yet</AlertDialogCancel>
                  <AlertDialogAction onClick={() => startTransition(() => markCompleteAction(dayNumber))}>
                    Yes, mark complete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Confidence</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              onClick={() => handleConfidence(rating)}
              disabled={isPending}
              className={cn(
                "flex size-9 items-center justify-center rounded-lg border text-sm font-medium transition-colors",
                progress.confidenceRating === rating
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40"
              )}
              aria-label={`Confidence ${rating} out of 5`}
            >
              {rating}
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => startTransition(() => saveNotesAction(dayNumber, notes))}
            placeholder="What did you learn, build, or figure out today?"
            rows={4}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Blockers</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={blockers}
            onChange={(e) => setBlockers(e.target.value)}
            onBlur={() => startTransition(() => saveBlockersAction(dayNumber, blockers))}
            placeholder="Anything you got stuck on?"
            rows={3}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">GitHub Link</CardTitle>
        </CardHeader>
        <CardContent>
          <Label htmlFor="github-url" className="sr-only">
            GitHub URL
          </Label>
          <Input
            id="github-url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            onBlur={() => startTransition(() => saveGithubUrlAction(dayNumber, githubUrl))}
            placeholder="https://github.com/you/devjourney-365"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Screenshots</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {progress.screenshotPaths.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {progress.screenshotPaths.map((path) => (
                <div key={path} className="group relative aspect-square overflow-hidden rounded-lg border">
                  <a href={screenshotUrl(path)} target="_blank" rel="noopener noreferrer">
                    <Image
                      src={screenshotUrl(path)}
                      alt="Screenshot"
                      fill
                      sizes="120px"
                      className="object-cover"
                      unoptimized
                    />
                  </a>
                  <button
                    onClick={() => startTransition(() => removeScreenshotAction(dayNumber, path))}
                    className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-background/90 text-foreground opacity-0 shadow transition-opacity group-hover:opacity-100"
                    aria-label="Remove screenshot"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          <Button variant="outline" size="sm" className="gap-2" onClick={() => fileInputRef.current?.click()}>
            <Upload className="size-3.5" /> Upload Screenshot
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
