"use client";

import * as React from "react";
import { CheckCircle2, Circle, ExternalLink, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RepoDetailSheet } from "@/components/github/repo-detail-sheet";
import { createRepoAction } from "@/app/(dashboard)/github/actions";
import { REPO_STATUSES, type GithubRepo } from "@/lib/github-repos-types";

export function ReposGrid({
  repos,
  projectOptions,
}: {
  repos: GithubRepo[];
  projectOptions: { id: string; title: string }[];
}) {
  const [isPending, startTransition] = React.useTransition();
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [newName, setNewName] = React.useState("");

  const selected = React.useMemo(() => repos.find((r) => r.id === selectedId) ?? null, [repos, selectedId]);

  function handleCreate() {
    if (!newName.trim()) return;
    startTransition(async () => {
      const id = await createRepoAction(newName);
      setNewName("");
      setDialogOpen(false);
      setSelectedId(id);
      setSheetOpen(true);
    });
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="size-4" /> Add Repository
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Repository</DialogTitle>
            </DialogHeader>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Repository name"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              autoFocus
            />
            <DialogFooter>
              <Button onClick={handleCreate} disabled={isPending || !newName.trim()}>
                Add
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {repos.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No repositories tracked yet. Add one to start building your portfolio.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {repos.map((repo) => {
            const statusLabel = REPO_STATUSES.find((s) => s.value === repo.status)?.label ?? repo.status;
            return (
              <Card
                key={repo.id}
                className="cursor-pointer transition-colors hover:border-primary/40"
                onClick={() => {
                  setSelectedId(repo.id);
                  setSheetOpen(true);
                }}
              >
                <CardContent className="flex flex-col gap-2 py-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{repo.repoName}</p>
                    <Badge variant="outline" className="shrink-0 font-normal">
                      {statusLabel}
                    </Badge>
                  </div>
                  {repo.description ? (
                    <p className="line-clamp-2 text-xs text-muted-foreground">{repo.description}</p>
                  ) : null}
                  {repo.linkedProjectTitle ? (
                    <p className="text-xs text-muted-foreground">Project: {repo.linkedProjectTitle}</p>
                  ) : null}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      {repo.readmeComplete ? (
                        <CheckCircle2 className="size-3 text-success" />
                      ) : (
                        <Circle className="size-3" />
                      )}
                      README
                    </span>
                    <span className="flex items-center gap-1">
                      {repo.testsComplete ? (
                        <CheckCircle2 className="size-3 text-success" />
                      ) : (
                        <Circle className="size-3" />
                      )}
                      Tests
                    </span>
                    {repo.repoUrl ? (
                      <a
                        href={repo.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="ml-auto inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        View <ExternalLink className="size-3" />
                      </a>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <RepoDetailSheet key={selectedId} repo={selected} projectOptions={projectOptions} open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  );
}
