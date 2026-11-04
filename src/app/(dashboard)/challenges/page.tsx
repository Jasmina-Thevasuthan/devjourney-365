import Link from "next/link";
import { Swords } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ChallengesPage() {
  return (
    <div>
      <PageHeader title="Coding Challenges" description="Sharpen problem-solving outside the daily curriculum." />
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-start gap-4 py-10 sm:py-14">
          <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Swords className="size-6" />
          </span>
          <div>
            <h2 className="text-lg font-semibold">Merged into Assignments</h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              A standalone challenges tracker would duplicate what Assignments already does well: submission,
              Strict Mentor grading bands, scores, and revision tasks. Rather than build a second, parallel
              grading pipeline, problem-solving practice lives there instead. This page is kept as an honest
              placeholder rather than removed outright, so the original 13-section layout stays intact.
            </p>
          </div>
          <Button asChild>
            <Link href="/assignments">Go to Assignments</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
