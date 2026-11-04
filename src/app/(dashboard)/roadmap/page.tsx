import { Map } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function RoadmapPage() {
  return (
    <div>
      <PageHeader title="365-Day Roadmap" description="The complete curriculum, phase by phase, week by week." />
      <StageStub
        icon={Map}
        title="365-Day Roadmap"
        stage={4}
        whatItWillDo={[
          "Browse all 12 phases and 52 weeks of the curriculum",
          "See every day's topic, objectives, and estimated time",
          "Track completion status day by day",
          "Jump directly into any day's learning page",
        ]}
      />
    </div>
  );
}
