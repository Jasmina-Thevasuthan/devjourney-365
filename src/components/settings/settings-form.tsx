"use client";

import * as React from "react";
import { KeyRound, LogOut, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { SaveStatus, useSaveStatus } from "@/components/today/save-status";
import {
  changePasswordAction,
  signOutAction,
  updateProfileAction,
  type ProfileFields,
} from "@/app/(dashboard)/settings/actions";
import type { Profile } from "@/lib/profile-data";

export function SettingsForm({ profile, userEmail }: { profile: Profile; userEmail: string }) {
  const [form, setForm] = React.useState<ProfileFields>({
    displayName: profile.displayName,
    startDate: profile.startDate,
    dailyTargetMinutes: profile.dailyTargetMinutes,
  });
  const profileStatus = useSaveStatus();

  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const passwordStatus = useSaveStatus();

  const [signingOut, startSignOut] = React.useTransition();

  async function changePassword() {
    const ok = await passwordStatus.run(() => changePasswordAction(password, confirm));
    if (ok) {
      setPassword("");
      setConfirm("");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Signed in as</p>
              <p className="text-sm font-medium">{userEmail}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => startSignOut(() => signOutAction())}
              disabled={signingOut}
            >
              <LogOut className="size-3.5" /> Sign out
            </Button>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="display-name">Display name</Label>
            <Input
              id="display-name"
              value={form.displayName}
              onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Learning plan</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="start-date">Start date (Day 1)</Label>
              <Input
                id="start-date"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">Changing this changes which day is &ldquo;today&rdquo;.</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="daily-target">Daily study target (minutes)</Label>
              <Input
                id="daily-target"
                type="number"
                min={30}
                max={960}
                step={15}
                value={form.dailyTargetMinutes}
                onChange={(e) => setForm((f) => ({ ...f, dailyTargetMinutes: Number(e.target.value) }))}
              />
              <p className="text-xs text-muted-foreground">Shown next to the study timer on Today.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="sm"
              className="w-fit gap-2"
              onClick={() => profileStatus.run(() => updateProfileAction(form))}
              disabled={profileStatus.state.kind === "saving"}
            >
              <Save className="size-3.5" /> Save changes
            </Button>
            <SaveStatus state={profileStatus.state} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Password</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="sm"
              variant="outline"
              className="w-fit gap-2"
              onClick={changePassword}
              disabled={!password || passwordStatus.state.kind === "saving"}
            >
              <KeyRound className="size-3.5" /> Change password
            </Button>
            <SaveStatus state={passwordStatus.state} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Dark is the default. Switch to light here.</p>
          <ThemeToggle />
        </CardContent>
      </Card>
    </div>
  );
}
