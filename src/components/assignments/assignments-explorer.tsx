"use client";

import * as React from "react";
import { ChevronRight, Search } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PHASES } from "@/config/phases";
import { SubmissionStatusBadge } from "@/components/assignments/status-badge";
import { AssignmentDetailSheet } from "@/components/assignments/assignment-detail-sheet";
import type { AssignmentDetail, PhaseGateSummary, SubmissionStatus } from "@/lib/assignments-data";

const STATUS_FILTERS: { value: "all" | SubmissionStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "submitted", label: "Submitted" },
  { value: "needs_revision", label: "Needs Revision" },
  { value: "passed", label: "Passed" },
];

const GATE_META: Record<PhaseGateSummary["gateStatus"], { label: string; className: string }> = {
  not_started: { label: "Not Started", className: "text-muted-foreground" },
  in_progress: { label: "In Progress", className: "text-warning" },
  needs_revision: { label: "Needs Revision", className: "text-destructive" },
  passed: { label: "Gate Passed", className: "text-success" },
};

export function AssignmentsExplorer({
  assignments,
  phaseGates,
}: {
  assignments: AssignmentDetail[];
  phaseGates: PhaseGateSummary[];
}) {
  const [statusFilter, setStatusFilter] = React.useState<"all" | SubmissionStatus>("all");
  const [search, setSearch] = React.useState("");
  const [selectedDay, setSelectedDay] = React.useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const gatesByPhase = React.useMemo(() => new Map(phaseGates.map((g) => [g.phaseNumber, g])), [phaseGates]);
  const selectedAssignment = React.useMemo(
    () => assignments.find((a) => a.dayNumber === selectedDay) ?? null,
    [assignments, selectedDay]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (q && !a.assignmentTitle.toLowerCase().includes(q) && !a.topic.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [assignments, statusFilter, search]);

  const byPhase = React.useMemo(() => {
    const map = new Map<number, AssignmentDetail[]>();
    for (const a of filtered) {
      const list = map.get(a.phaseNumber) ?? [];
      list.push(a);
      map.set(a.phaseNumber, list);
    }
    return map;
  }, [filtered]);

  function openAssignment(dayNumber: number) {
    setSelectedDay(dayNumber);
    setSheetOpen(true);
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assignments..."
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <Button
              key={f.value}
              size="sm"
              variant={statusFilter === f.value ? "default" : "outline"}
              onClick={() => setStatusFilter(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      <Accordion type="multiple" defaultValue={["phase-1"]} className="flex flex-col gap-3">
        {PHASES.map((phase) => {
          const phaseAssignments = (byPhase.get(phase.number) ?? []).sort((a, b) => a.dayNumber - b.dayNumber);
          if (phaseAssignments.length === 0) return null;
          const gate = gatesByPhase.get(phase.number);

          return (
            <AccordionItem
              key={phase.number}
              value={`phase-${phase.number}`}
              className="rounded-xl border bg-card px-4"
            >
              <AccordionTrigger className="py-4 hover:no-underline">
                <div className="flex flex-1 flex-wrap items-center justify-between gap-2 pr-2 text-left">
                  <div>
                    <p className="text-sm font-semibold">
                      Phase {phase.number}: {phase.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{phaseAssignments.length} assignment(s)</p>
                  </div>
                  {gate ? (
                    <div className="flex items-center gap-2">
                      {gate.averageScore !== null ? (
                        <span className="text-xs text-muted-foreground">Avg {gate.averageScore}</span>
                      ) : null}
                      <Badge variant="outline" className={cn("font-normal", GATE_META[gate.gateStatus].className)}>
                        {GATE_META[gate.gateStatus].label}
                      </Badge>
                    </div>
                  ) : null}
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="flex flex-col gap-1.5">
                  {phaseAssignments.map((a) => (
                    <button
                      key={a.dayNumber}
                      onClick={() => openAssignment(a.dayNumber)}
                      className="group flex w-full items-center gap-3 rounded-lg border bg-background px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-accent/40"
                    >
                      <span className="w-14 shrink-0 text-xs font-medium text-muted-foreground">
                        Day {a.dayNumber}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">{a.assignmentTitle}</span>
                      <Badge variant="outline" className="hidden font-normal sm:inline-flex">
                        {a.category}
                      </Badge>
                      {a.score !== null ? (
                        <span className="text-xs font-medium text-muted-foreground">{a.score}/100</span>
                      ) : null}
                      <SubmissionStatusBadge status={a.status} />
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </button>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      <AssignmentDetailSheet
        key={selectedDay}
        assignment={selectedAssignment}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </>
  );
}
