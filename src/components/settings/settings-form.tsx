"use client";

import * as React from "react";
import { LogOut, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { updateProfileAction, signOutAction, type ProfileFields } from "@/app/(dashboard)/settings/actions";
import type { Profile } from "@/lib/profile-data";

export function SettingsForm({ profile, userEmail }: { profile: Profile; userEmail: string }) {
  const [isPending, startTransition] = React.useTransition();
  const [saved, setSaved] = React.useState(false);
  const [form, setForm] = React.useState<ProfileFields>({
    displayName: profile.displayName,
    startDate: profile.startDate,
    dailyTargetMinutes: profile.dailyTargetMinutes,
    weeklyTargetMinutes: profile.weeklyTargetMinutes,
    timezone: profile.timezone,
  });

  function handleSave() {
    startTransition(async () => {
      await updateProfileAction(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{userEmail}</p>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => startTransition(() => signOutAction())}
            disabled={isPending}
          >
            <LogOut className="size-3.5" /> Sign Out
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Program Settings</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div>
            <Label htmlFor="display-name">Display Name</Label>
            <Input
              id="display-name"
              value={form.displayName}
              onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start-date">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="timezone">Timezone</Label>
              <Input
                id="timezone"
                value={form.timezone}
                onChange={(e) => setForm((f) => ({ ...f, timezone: e.target.value }))}
                placeholder="Asia/Colombo"
              />
            </div>
            <div>
              <Label htmlFor="daily-target">Daily Target (minutes)</Label>
              <Input
                id="daily-target"
                type="number"
                min={30}
                value={form.dailyTargetMinutes}
                onChange={(e) => setForm((f) => ({ ...f, dailyTargetMinutes: Number(e.target.value) }))}
              />
            </div>
            <div>
              <Label htmlFor="weekly-target">Weekly Target (minutes)</Label>
              <Input
                id="weekly-target"
                type="number"
                min={60}
                value={form.weeklyTargetMinutes}
                onChange={(e) => setForm((f) => ({ ...f, weeklyTargetMinutes: Number(e.target.value) }))}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="w-fit gap-2" onClick={handleSave} disabled={isPending}>
              <Save className="size-3.5" /> Save Changes
            </Button>
            {saved ? <span className="text-sm text-success">Saved</span> : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Switch between dark and light mode.</p>
          <ThemeToggle />
        </CardContent>
      </Card>

      <Card className="border-dashed">
        <CardContent className="py-5 text-sm text-muted-foreground">
          Notification preferences, data export, and curriculum preferences aren&apos;t built yet — this settings
          page covers what actually affects the app today (your schedule, timezone, theme, and account).
        </CardContent>
      </Card>
    </div>
  );
}
