import type { LucideIcon } from "lucide-react";
import { Lightbulb, FileEdit, Send, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { LinkedInPostStatus } from "@/lib/linkedin-data";

const STATUS_META: Record<LinkedInPostStatus, { label: string; icon: LucideIcon; className: string }> = {
  idea: { label: "Idea", icon: Lightbulb, className: "text-muted-foreground border-border" },
  draft: { label: "Draft", icon: FileEdit, className: "text-warning border-warning/40" },
  ready_to_publish: { label: "Ready to Publish", icon: Send, className: "text-primary border-primary/40" },
  published: { label: "Published", icon: CheckCircle2, className: "text-success border-success/40" },
};

export function PostStatusBadge({ status }: { status: LinkedInPostStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <Badge variant="outline" className={cn("gap-1 font-normal", meta.className)}>
      <Icon className="size-3" /> {meta.label}
    </Badge>
  );
}
