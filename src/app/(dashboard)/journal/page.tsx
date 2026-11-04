import { NotebookPen } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function LearningJournalPage() {
  return (
    <div>
      <PageHeader title="Learning Journal" description="Daily notes, mistakes, solutions, and reflections." />
      <StageStub
        icon={NotebookPen}
        title="Learning Journal"
        stage={8}
        whatItWillDo={[
          "A daily entry for notes, key concepts, challenges, and solutions",
          "Track what AI helped with versus what you solved independently",
          "Search and filter past entries by day, topic, or keyword",
        ]}
      />
    </div>
  );
}
