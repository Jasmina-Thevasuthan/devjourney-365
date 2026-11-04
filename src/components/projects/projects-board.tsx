"use client";

import * as React from "react";
import { Plus } from "lucide-react";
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
import { ProjectDetailSheet } from "@/components/projects/project-detail-sheet";
import { createProjectAction } from "@/app/(dashboard)/projects/actions";
import { PROJECT_STATUSES, type Project } from "@/lib/projects-types";

export function ProjectsBoard({ projects }: { projects: Project[] }) {
  const [isPending, startTransition] = React.useTransition();
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState("");

  const selected = React.useMemo(() => projects.find((p) => p.id === selectedId) ?? null, [projects, selectedId]);

  function handleCreate() {
    if (!newTitle.trim()) return;
    startTransition(async () => {
      const id = await createProjectAction(newTitle);
      setNewTitle("");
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
              <Plus className="size-4" /> New Project
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Project</DialogTitle>
            </DialogHeader>
            <Input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Project title"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              autoFocus
            />
            <DialogFooter>
              <Button onClick={handleCreate} disabled={isPending || !newTitle.trim()}>
                Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {PROJECT_STATUSES.map((status) => {
          const columnProjects = projects.filter((p) => p.status === status.value);
          return (
            <div key={status.value} className="flex w-72 shrink-0 flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <p className="text-sm font-semibold">{status.label}</p>
                <Badge variant="outline" className="font-normal text-muted-foreground">
                  {columnProjects.length}
                </Badge>
              </div>
              <div className="flex flex-col gap-2">
                {columnProjects.map((project) => {
                  const completedTasks = project.tasks.filter((t) => t.completed).length;
                  return (
                    <Card
                      key={project.id}
                      className="cursor-pointer transition-colors hover:border-primary/40"
                      onClick={() => {
                        setSelectedId(project.id);
                        setSheetOpen(true);
                      }}
                    >
                      <CardContent className="flex flex-col gap-2 py-4">
                        <p className="text-sm font-medium">{project.title}</p>
                        {project.description ? (
                          <p className="line-clamp-2 text-xs text-muted-foreground">{project.description}</p>
                        ) : null}
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          {project.tasks.length > 0 ? (
                            <span>
                              {completedTasks}/{project.tasks.length} tasks
                            </span>
                          ) : null}
                          {project.linkedDayNumber ? <span>Day {project.linkedDayNumber}</span> : null}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                {columnProjects.length === 0 ? (
                  <p className="rounded-lg border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
                    Nothing here yet
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <ProjectDetailSheet key={selectedId} project={selected} open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  );
}
