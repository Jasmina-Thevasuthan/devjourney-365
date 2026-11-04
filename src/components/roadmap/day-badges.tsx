import type { LucideIcon } from "lucide-react";
import { BookOpen, Dumbbell, Hammer, RotateCcw, ClipboardCheck, CheckCircle2, CircleDot, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { CurriculumDayDetail, ProgressStatus } from "@/lib/curriculum-data";

const DAY_TYPE_META: Record<CurriculumDayDetail["dayType"], { label: string; icon: LucideIcon }> = {
  learning: { label: "Learning", icon: BookOpen },
  practice: { label: "Practice", icon: Dumbbell },
  project: { label: "Project", icon: Hammer },
  review: { label: "Review", icon: RotateCcw },
  assessment: { label: "Assessment", icon: ClipboardCheck },
};

export function DayTypeBadge({ dayType }: { dayType: CurriculumDayDetail["dayType"] }) {
  const meta = DAY_TYPE_META[dayType];
  const Icon = meta.icon;
  return (
    <Badge variant="secondary" className="gap-1 font-normal">
      <Icon className="size-3" /> {meta.label}
    </Badge>
  );
}

const DIFFICULTY_META: Record<CurriculumDayDetail["difficulty"], string> = {
  beginner: "border-success/40 text-success",
  intermediate: "border-warning/40 text-warning",
  advanced: "border-primary/40 text-primary",
};

export function DifficultyBadge({ difficulty }: { difficulty: CurriculumDayDetail["difficulty"] }) {
  return (
    <Badge variant="outline" className={cn("capitalize font-normal", DIFFICULTY_META[difficulty])}>
      {difficulty}
    </Badge>
  );
}

const PROGRESS_META: Record<ProgressStatus, { label: string; icon: LucideIcon; className: string }> = {
  not_started: { label: "Not started", icon: Circle, className: "text-muted-foreground" },
  in_progress: { label: "In progress", icon: CircleDot, className: "text-warning" },
  completed: { label: "Completed", icon: CheckCircle2, className: "text-success" },
};

export function ProgressStatusIndicator({ status }: { status: ProgressStatus }) {
  const meta = PROGRESS_META[status];
  const Icon = meta.icon;
  return (
    <span className={cn("flex items-center gap-1.5 text-xs font-medium", meta.className)}>
      <Icon className="size-3.5" /> {meta.label}
    </span>
  );
}
