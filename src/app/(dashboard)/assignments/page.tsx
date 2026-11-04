import { ClipboardList } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function AssignmentsPage() {
  return (
    <div>
      <PageHeader title="Assignments" description="Submit work and track grading against clear acceptance criteria." />
      <StageStub
        icon={ClipboardList}
        title="Assignments"
        stage={6}
        whatItWillDo={[
          "Submit GitHub links, demo URLs, and screenshots for each assignment",
          "Track status from Not Started through Passed",
          "See mentor feedback, scores, and revision requirements",
          "Filter by category: coding, debugging, algorithms, architecture, AI, startup",
        ]}
      />
    </div>
  );
}
