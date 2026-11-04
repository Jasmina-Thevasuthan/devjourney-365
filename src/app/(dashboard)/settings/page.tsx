import { Settings } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StageStub } from "@/components/stage-stub";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" description="Configure your program, targets, and account." />
      <StageStub
        icon={Settings}
        title="Settings"
        stage={9}
        whatItWillDo={[
          "Set your start date, daily and weekly study targets, and timezone",
          "Switch themes and manage notification preferences",
          "Sign in with Supabase authentication",
          "Export your data",
        ]}
      />
    </div>
  );
}
