import { Share2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function LinkedInStudioPage() {
  return (
    <div>
      <PageHeader title="LinkedIn Studio" description="Learning in public, one honest update every week." />
      <StageStub
        icon={Share2}
        title="LinkedIn Studio"
        stage={7}
        whatItWillDo={[
          "A 52-week content strategy mapped to your actual phase and progress",
          "Draft, edit, and move posts from Idea through Published",
          "Drafts are always built from work you've actually recorded — never invented",
        ]}
      />
    </div>
  );
}
