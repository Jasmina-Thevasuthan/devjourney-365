import { PageHeader } from "@/components/layout/page-header";
import { SettingsForm } from "@/components/settings/settings-form";
import { getProfile } from "@/lib/profile-data";
import { getCurrentUser } from "@/lib/supabase/current-user";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [profile, user] = await Promise.all([getProfile(), getCurrentUser()]);

  return (
    <div>
      <PageHeader title="Settings" description="Configure your program, targets, and account." />
      <SettingsForm profile={profile} userEmail={user.email ?? ""} />
    </div>
  );
}
