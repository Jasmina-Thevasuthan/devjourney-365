import { FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function ProjectsPage() {
  return (
    <div>
      <PageHeader title="Projects" description="Build and ship real, portfolio-worthy projects." />
      <StageStub
        icon={FolderKanban}
        title="Projects"
        stage={8}
        whatItWillDo={[
          "A Kanban board from Idea through Completed",
          "Features, tech stack, requirements, and milestones per project",
          "Links to GitHub repos, live demos, and screenshots",
          "Projects linked back to the curriculum days and assignments that built them",
        ]}
      />
    </div>
  );
}
