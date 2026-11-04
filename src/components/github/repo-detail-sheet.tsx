"use client";

import * as React from "react";
import Image from "next/image";
import { Trash2, Upload, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  updateRepoDetailsAction,
  deleteRepoAction,
  uploadRepoScreenshotAction,
  removeRepoScreenshotAction,
  type RepoDetailsInput,
} from "@/app/(dashboard)/github/actions";
import { REPO_STATUSES, type GithubRepo } from "@/lib/github-repos-types";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

function screenshotUrl(path: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/screenshots/${path}`;
}

export function RepoDetailSheet({
  repo,
  projectOptions,
  open,
  onOpenChange,
}: {
  repo: GithubRepo | null;
  projectOptions: { id: string; title: string }[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = React.useTransition();
  const [form, setForm] = React.useState<RepoDetailsInput>(() => ({
    repoName: repo?.repoName ?? "",
    description: repo?.description ?? "",
    linkedProjectId: repo?.linkedProjectId ?? null,
    repoUrl: repo?.repoUrl ?? "",
    branch: repo?.branch ?? "",
    commitUrl: repo?.commitUrl ?? "",
    prUrl: repo?.prUrl ?? "",
    deploymentUrl: repo?.deploymentUrl ?? "",
    readmeComplete: repo?.readmeComplete ?? false,
    testsComplete: repo?.testsComplete ?? false,
    status: repo?.status ?? "in_progress",
  }));
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (!repo) return null;

  function save(overrides?: Partial<RepoDetailsInput>) {
    if (!repo) return;
    const next = { ...form, ...overrides };
    if (overrides) setForm(next);
    startTransition(() => updateRepoDetailsAction(repo.id, next));
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !repo) return;
    const formData = new FormData();
    formData.append("file", file);
    startTransition(async () => {
      await uploadRepoScreenshotAction(repo.id, formData);
    });
    event.target.value = "";
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="gap-3 border-b">
          <Select value={form.status} onValueChange={(v) => save({ status: v as RepoDetailsInput["status"] })}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REPO_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <SheetTitle className="text-left text-lg">
            <Input
              value={form.repoName}
              onChange={(e) => setForm((f) => ({ ...f, repoName: e.target.value }))}
              onBlur={() => save()}
              className="text-lg font-semibold"
            />
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-5 px-4 pb-8 pt-2 sm:px-6">
            <div>
              <Label htmlFor="repo-desc" className="text-xs text-muted-foreground">
                Description
              </Label>
              <Textarea
                id="repo-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                onBlur={() => save()}
                disabled={isPending}
              />
            </div>

            {projectOptions.length > 0 ? (
              <div>
                <Label className="text-xs text-muted-foreground">Linked Project</Label>
                <Select
                  value={form.linkedProjectId ?? "none"}
                  onValueChange={(v) => save({ linkedProjectId: v === "none" ? null : v })}
                >
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {projectOptions.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="repo-url" className="text-xs text-muted-foreground">
                  Repository URL
                </Label>
                <Input
                  id="repo-url"
                  value={form.repoUrl}
                  onChange={(e) => setForm((f) => ({ ...f, repoUrl: e.target.value }))}
                  onBlur={() => save()}
                  placeholder="https://github.com/you/repo"
                  disabled={isPending}
                />
              </div>
              <div>
                <Label htmlFor="repo-branch" className="text-xs text-muted-foreground">
                  Branch
                </Label>
                <Input
                  id="repo-branch"
                  value={form.branch}
                  onChange={(e) => setForm((f) => ({ ...f, branch: e.target.value }))}
                  onBlur={() => save()}
                  placeholder="main"
                  disabled={isPending}
                />
              </div>
              <div>
                <Label htmlFor="repo-commit" className="text-xs text-muted-foreground">
                  Commit Link
                </Label>
                <Input
                  id="repo-commit"
                  value={form.commitUrl}
                  onChange={(e) => setForm((f) => ({ ...f, commitUrl: e.target.value }))}
                  onBlur={() => save()}
                  disabled={isPending}
                />
              </div>
              <div>
                <Label htmlFor="repo-pr" className="text-xs text-muted-foreground">
                  PR Link
                </Label>
                <Input
                  id="repo-pr"
                  value={form.prUrl}
                  onChange={(e) => setForm((f) => ({ ...f, prUrl: e.target.value }))}
                  onBlur={() => save()}
                  disabled={isPending}
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="repo-deploy" className="text-xs text-muted-foreground">
                  Deployment URL
                </Label>
                <Input
                  id="repo-deploy"
                  value={form.deploymentUrl}
                  onChange={(e) => setForm((f) => ({ ...f, deploymentUrl: e.target.value }))}
                  onBlur={() => save()}
                  disabled={isPending}
                />
              </div>
            </div>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={form.readmeComplete} onCheckedChange={(v) => save({ readmeComplete: !!v })} />
                README complete
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={form.testsComplete} onCheckedChange={(v) => save({ testsComplete: !!v })} />
                Tests complete
              </label>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold">Screenshot</h3>
              {repo.screenshotPaths.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {repo.screenshotPaths.map((path) => (
                    <div key={path} className="group relative aspect-square overflow-hidden rounded-lg border">
                      <a href={screenshotUrl(path)} target="_blank" rel="noopener noreferrer">
                        <Image src={screenshotUrl(path)} alt="Repo screenshot" fill sizes="120px" className="object-cover" unoptimized />
                      </a>
                      <button
                        onClick={() => startTransition(() => removeRepoScreenshotAction(repo.id, path))}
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
                  <Trash2 className="size-3.5" /> Delete Repository
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete &quot;{repo.repoName}&quot;?</AlertDialogTitle>
                  <AlertDialogDescription>This only removes it from your portfolio tracker — not from GitHub.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      startTransition(() => deleteRepoAction(repo.id));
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
