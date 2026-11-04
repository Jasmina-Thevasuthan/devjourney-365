import { Swords } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function ChallengesPage() {
  return (
    <div>
      <PageHeader title="Coding Challenges" description="Sharpen problem-solving outside the daily curriculum." />
      <StageStub
        icon={Swords}
        title="Coding Challenges"
        stage={6}
        whatItWillDo={[
          "Standalone coding and algorithm challenges, independent of the daily plan",
          "Track attempts, solutions, time spent, and difficulty",
          "Build problem-solving speed and pattern recognition over time",
        ]}
      />
    </div>
  );
}
