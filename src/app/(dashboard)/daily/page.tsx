import { BookOpenCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function DailyLearningPage() {
  return (
    <div>
      <PageHeader title="Daily Learning" description="Today's focus, tasks, and assignment." />
      <StageStub
        icon={BookOpenCheck}
        title="Daily Learning"
        stage={5}
        whatItWillDo={[
          "Today's objectives, concepts, tasks, and assignment",
          "A learning timer you start and stop yourself",
          "Checklists for tasks and coding exercises",
          "Notes, confidence rating, and a real mark-complete action — never automatic",
        ]}
      />
    </div>
  );
}
