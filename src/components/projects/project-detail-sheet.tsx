"use client";

import * as React from "react";
import Image from "next/image";
import { Plus, Trash2, Upload, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  updateProjectDetailsAction,
  updateProjectStatusAction,
  deleteProjectAction,
  addProjectTaskAction,
  toggleProjectTaskAction,
  removeProjectTaskAction,
  addProjectMilestoneAction,
  toggleProjectMilestoneAction,
  removeProjectMilestoneAction,
  uploadProjectScreenshotAction,
  removeProjectScreenshotAction,
  type ProjectDetailsInput,
} from "@/app/(dashboard)/projects/actions";
import { PROJECT_STATUSES, type Project } from "@/lib/projects-types";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

function screenshotUrl(path: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/screenshots/${path}`;
}

export function ProjectDetailSheet({
  project,
  open,
  onOpenChange,
}: {
  project: Project | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = React.useTransition();
  const [form, setForm] = React.useState<ProjectDetailsInput>(() => ({
    title: project?.title ?? "",
    description: project?.description ?? "",
    problemStatement: project?.problemStatement ?? "",
    targetUsers: project?.targetUsers ?? "",
    featuresText: project?.features.join("\n") ?? "",
    techStackText: project?.techStack.join("\n") ?? "",
    requirementsText: project?.requirements.join("\n") ?? "",
    githubUrl: project?.githubUrl ?? "",
    demoUrl: project?.demoUrl ?? "",
    linkedDayNumber: project?.linkedDayNumber ?? null,
    startDate: project?.startDate ?? null,
    targetCompletionDate: project?.targetCompletionDate ?? null,
  }));
  const [newTask, setNewTask] = React.useState("");
  const [newMilestone, setNewMilestone] = React.useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (!project) return null;

  function saveDetails() {
    if (!project) return;
    startTransition(() => updateProjectDetailsAction(project.id, form));
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !project) return;
    const formData = new FormData();
    formData.append("file", file);
    startTransition(async () => {
      await uploadProjectScreenshotAction(project.id, formData);
    });
    event.target.value = "";
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="gap-3 border-b">
          <div className="flex items-center gap-2">
            <Select
              value={project.status}
              onValueChange={(value) => startTransition(() => updateProjectStatusAction(project.id, value as Project["status"]))}
            >
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROJECT_STATUSES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {project.linkedDayNumber ? (
              <Badge variant="outline" className="font-normal">
                Linked to Day {project.linkedDayNumber}
              </Badge>
            ) : null}
          </div>
          <SheetTitle className="text-left text-lg">
            <Input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              onBlur={saveDetails}
              className="text-lg font-semibold"
            />
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-6 px-4 pb-8 pt-2 sm:px-6">
            <div>
              <Label htmlFor="proj-desc" className="text-xs text-muted-foreground">
                Description
              </Label>
              <Textarea
                id="proj-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                onBlur={saveDetails}
                disabled={isPending}
              />
            </div>
            <div>
              <Label htmlFor="proj-problem" className="text-xs text-muted-foreground">
                Problem Being Solved
              </Label>
              <Textarea
                id="proj-problem"
                rows={2}
                value={form.problemStatement}
                onChange={(e) => setForm((f) => ({ ...f, problemStatement: e.target.value }))}
                onBlur={saveDetails}
                disabled={isPending}
              />
            </div>
            <div>
              <Label htmlFor="proj-users" className="text-xs text-muted-foreground">
                Target Users
              </Label>
              <Textarea
                id="proj-users"
                rows={2}
                value={form.targetUsers}
                onChange={(e) => setForm((f) => ({ ...f, targetUsers: e.target.value }))}
                onBlur={saveDetails}
                disabled={isPending}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="proj-features" className="text-xs text-muted-foreground">
                  Features (one per line)
                </Label>
                <Textarea
                  id="proj-features"
                  rows={4}
                  value={form.featuresText}
                  onChange={(e) => setForm((f) => ({ ...f, featuresText: e.target.value }))}
                  onBlur={saveDetails}
                  disabled={isPending}
                />
              </div>
              <div>
                <Label htmlFor="proj-stack" className="text-xs text-muted-foreground">
                  Tech Stack (one per line)
                </Label>
                <Textarea
                  id="proj-stack"
                  rows={4}
                  value={form.techStackText}
                  onChange={(e) => setForm((f) => ({ ...f, techStackText: e.target.value }))}
                  onBlur={saveDetails}
                  disabled={isPending}
                />
              </div>
              <div>
                <Label htmlFor="proj-reqs" className="text-xs text-muted-foreground">
                  Requirements (one per line)
                </Label>
                <Textarea
                  id="proj-reqs"
                  rows={4}
                  value={form.requirementsText}
                  onChange={(e) => setForm((f) => ({ ...f, requirementsText: e.target.value }))}
                  onBlur={saveDetails}
                  disabled={isPending}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="proj-github" className="text-xs text-muted-foreground">
                  GitHub URL
                </Label>
                <Input
                  id="proj-github"
                  value={form.githubUrl}
                  onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
                  onBlur={saveDetails}
                  disabled={isPending}
                />
              </div>
              <div>
                <Label htmlFor="proj-demo" className="text-xs text-muted-foreground">
                  Demo URL
                </Label>
                <Input
                  id="proj-demo"
                  value={form.demoUrl}
                  onChange={(e) => setForm((f) => ({ ...f, demoUrl: e.target.value }))}
                  onBlur={saveDetails}
                  disabled={isPending}
                />
              </div>
              <div>
                <Label htmlFor="proj-start" className="text-xs text-muted-foreground">
                  Start Date
                </Label>
                <Input
                  id="proj-start"
                  type="date"
                  value={form.startDate ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value || null }))}
                  onBlur={saveDetails}
                  disabled={isPending}
                />
              </div>
              <div>
                <Label htmlFor="proj-target" className="text-xs text-muted-foreground">
                  Target Completion
                </Label>
                <Input
                  id="proj-target"
                  type="date"
                  value={form.targetCompletionDate ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, targetCompletionDate: e.target.value || null }))}
                  onBlur={saveDetails}
                  disabled={isPending}
                />
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="mb-2 text-sm font-semibold">Tasks</h3>
              <ul className="flex flex-col gap-1.5">
                {project.tasks.map((task, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={() => startTransition(() => toggleProjectTaskAction(project.id, i))}
                    />
                    <span className={task.completed ? "flex-1 text-sm text-muted-foreground line-through" : "flex-1 text-sm"}>
                      {task.text}
                    </span>
                    <button onClick={() => startTransition(() => removeProjectTaskAction(project.id, i))} aria-label="Remove task">
                      <X className="size-3.5 text-muted-foreground hover:text-destructive" />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex gap-2">
                <Input
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Add a task..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      startTransition(() => addProjectTaskAction(project.id, newTask));
                      setNewTask("");
                    }
                  }}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    startTransition(() => addProjectTaskAction(project.id, newTask));
                    setNewTask("");
                  }}
                >
                  <Plus className="size-4" />
                </Button>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold">Milestones</h3>
              <ul className="flex flex-col gap-1.5">
                {project.milestones.map((milestone, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Checkbox
                      checked={milestone.completed}
                      onCheckedChange={() => startTransition(() => toggleProjectMilestoneAction(project.id, i))}
                    />
                    <span className={milestone.completed ? "flex-1 text-sm text-muted-foreground line-through" : "flex-1 text-sm"}>
                      {milestone.text}
                      {milestone.targetDate ? ` (by ${milestone.targetDate})` : ""}
                    </span>
                    <button onClick={() => startTransition(() => removeProjectMilestoneAction(project.id, i))} aria-label="Remove milestone">
                      <X className="size-3.5 text-muted-foreground hover:text-destructive" />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex gap-2">
                <Input
                  value={newMilestone}
                  onChange={(e) => setNewMilestone(e.target.value)}
                  placeholder="Add a milestone..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      startTransition(() => addProjectMilestoneAction(project.id, newMilestone, null));
                      setNewMilestone("");
                    }
                  }}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    startTransition(() => addProjectMilestoneAction(project.id, newMilestone, null));
                    setNewMilestone("");
                  }}
                >
                  <Plus className="size-4" />
                </Button>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold">Screenshots</h3>
              {project.screenshotPaths.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {project.screenshotPaths.map((path) => (
                    <div key={path} className="group relative aspect-square overflow-hidden rounded-lg border">
                      <a href={screenshotUrl(path)} target="_blank" rel="noopener noreferrer">
                        <Image src={screenshotUrl(path)} alt="Project screenshot" fill sizes="120px" className="object-cover" unoptimized />
                      </a>
                      <button
                        onClick={() => startTransition(() => removeProjectScreenshotAction(project.id, path))}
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
              <Button variant="outline" size="sm" className="mt-2 gap-2" onClick={() => fileInputRef.current?.click()}>
                <Upload className="size-3.5" /> Upload Screenshot
              </Button>
            </div>

            <Separator />

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-fit gap-2 text-destructive hover:text-destructive">
                  <Trash2 className="size-3.5" /> Delete Project
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete &quot;{project.title}&quot;?</AlertDialogTitle>
                  <AlertDialogDescription>This can&apos;t be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      startTransition(() => deleteProjectAction(project.id));
                      onOpenChange(false);
                    }}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
