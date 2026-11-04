import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function AnalyticsPage() {
  return (
    <div>
      <PageHeader title="Analytics" description="Real progress, built only from real records." />
      <StageStub
        icon={BarChart3}
        title="Analytics"
        stage={8}
        whatItWillDo={[
          "Daily, weekly, and monthly learning hours",
          "Skill, assignment, and assessment performance over time",
          "Consistency and streak tracking",
          "Every chart backed by real database records — never mock data",
        ]}
      />
    </div>
  );
}
