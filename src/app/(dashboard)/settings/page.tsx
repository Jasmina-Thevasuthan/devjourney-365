import { PageHeader } from "@/components/layout/page-header";
import { SettingsForm } from "@/components/settings/settings-form";
import { getProfile } from "@/lib/profile-data";
import { getCurrentUser } from "@/lib/supabase/current-user";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [profile, user] = await Promise.all([getProfile(), getCurrentUser()]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader title="Settings" description="Your account, password, learning plan and theme." />
      <SettingsForm profile={profile} userEmail={user.email ?? ""} />
    </div>
  );
}
