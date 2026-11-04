import { Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function SkillsPage() {
  return (
    <div>
      <PageHeader title="Skills" description="Track real mastery across JavaScript, frontend, backend, engineering, AI, and startup skills." />
      <StageStub
        icon={Sparkles}
        title="Skills"
        stage={8}
        whatItWillDo={[
          "Skill trees across JavaScript, frontend, backend, engineering, AI, and startup domains",
          "Levels from Not Started through Mastered",
          "Mastery only ever awarded after a passed assessment or real project evidence",
        ]}
      />
    </div>
  );
}
