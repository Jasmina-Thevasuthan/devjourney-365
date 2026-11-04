import { FolderGit2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function GitHubPortfolioPage() {
  return (
    <div>
      <PageHeader title="GitHub Portfolio" description="Your public body of work, tracked in one place." />
      <StageStub
        icon={FolderGit2}
        title="GitHub Portfolio"
        stage={8}
        whatItWillDo={[
          "Track every repository: README completion, tests, deployment URL, screenshots",
          "Link repos back to the projects and assignments that produced them",
          "A running, shareable portfolio of real shipped work",
        ]}
      />
    </div>
  );
}
