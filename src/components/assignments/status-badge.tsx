import type { LucideIcon } from "lucide-react";
import { Circle, CircleDot, Send, AlertCircle, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SubmissionStatus } from "@/lib/assignments-data";

const STATUS_META: Record<SubmissionStatus, { label: string; icon: LucideIcon; className: string }> = {
  not_started: { label: "Not Started", icon: Circle, className: "text-muted-foreground border-border" },
  in_progress: { label: "In Progress", icon: CircleDot, className: "text-warning border-warning/40" },
  submitted: { label: "Submitted", icon: Send, className: "text-primary border-primary/40" },
  needs_revision: { label: "Needs Revision", icon: AlertCircle, className: "text-destructive border-destructive/40" },
  passed: { label: "Passed", icon: CheckCircle2, className: "text-success border-success/40" },
};

export function SubmissionStatusBadge({ status }: { status: SubmissionStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <Badge variant="outline" className={cn("gap-1 font-normal", meta.className)}>
      <Icon className="size-3" /> {meta.label}
    </Badge>
  );
}
