import { CalendarCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function WeeklyReviewsPage() {
  return (
    <div>
      <PageHeader title="Weekly Reviews" description="Reflect honestly, then lock it in as a permanent record." />
      <StageStub
        icon={CalendarCheck}
        title="Weekly Reviews"
        stage={7}
        whatItWillDo={[
          "A structured review for every one of the 52 weeks",
          "What you learned, built, struggled with, solved independently, and used AI for",
          "Locks as an immutable historical record once submitted",
        ]}
      />
    </div>
  );
}
