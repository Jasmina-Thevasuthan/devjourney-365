import type { LucideIcon } from "lucide-react";
import { Construction } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function StageStub({
  icon: Icon,
  title,
  whatItWillDo,
  stage,
}: {
  icon: LucideIcon;
  title: string;
  whatItWillDo: string[];
  stage: number;
}) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-start gap-4 py-10 sm:py-14">
        <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Icon className="size-6" />
        </span>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">{title}</h2>
            <Badge variant="outline" className="gap-1 text-muted-foreground">
              <Construction className="size-3" /> Arrives in Stage {stage}
            </Badge>
          </div>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            This section is scaffolded with real navigation and layout, but its data and interactions are not built
            yet. Here is what it will do once wired up:
          </p>
        </div>
        <ul className="w-full max-w-xl list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
          {whatItWillDo.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
