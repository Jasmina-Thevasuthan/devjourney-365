"use client";

import * as React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { setSkillLevelAction } from "@/app/(dashboard)/skills/actions";
import { SKILL_LEVELS, SKILL_LEVEL_LABELS, type SkillLevel } from "@/config/skills-catalog";
import type { SkillWithProgress } from "@/lib/skills-data";

const LEVEL_CLASSES: Record<SkillLevel, string> = {
  not_started: "text-muted-foreground",
  learning: "text-muted-foreground",
  practicing: "text-warning",
  competent: "text-warning",
  proficient: "text-primary",
  mastered: "text-success",
};

export function SkillRow({ skill }: { skill: SkillWithProgress }) {
  const [isPending, startTransition] = React.useTransition();
  const [level, setLevel] = React.useState<SkillLevel>(skill.level);
  const [evidenceNote, setEvidenceNote] = React.useState(skill.evidenceNote);
  const [error, setError] = React.useState<string | null>(null);
  const [showEvidenceInput, setShowEvidenceInput] = React.useState(skill.level === "mastered");

  function handleLevelChange(value: string) {
    const newLevel = value as SkillLevel;
    setLevel(newLevel);
    setError(null);
    if (newLevel === "mastered") {
      setShowEvidenceInput(true);
      if (!evidenceNote.trim()) return; // wait for evidence before saving
    } else {
      setShowEvidenceInput(false);
    }
    startTransition(async () => {
      try {
        await setSkillLevelAction(skill.key, newLevel, evidenceNote);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not update.");
      }
    });
  }

  function handleEvidenceBlur() {
    if (level !== "mastered") return;
    setError(null);
    startTransition(async () => {
      try {
        await setSkillLevelAction(skill.key, level, evidenceNote);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not update.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-1.5 rounded-lg border bg-background px-3 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">{skill.name}</span>
        <Select value={level} onValueChange={handleLevelChange} disabled={isPending}>
          <SelectTrigger className={cn("h-8 w-40 text-xs", LEVEL_CLASSES[level])}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SKILL_LEVELS.map((l) => (
              <SelectItem key={l} value={l}>
                {SKILL_LEVEL_LABELS[l]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {showEvidenceInput ? (
        <div>
          <Input
            value={evidenceNote}
            onChange={(e) => setEvidenceNote(e.target.value)}
            onBlur={handleEvidenceBlur}
            placeholder="Evidence: which assessment or project proves this?"
            className="h-7 text-xs"
            disabled={isPending}
          />
        </div>
      ) : null}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      {level === "mastered" && !showEvidenceInput && skill.evidenceNote ? (
        <Badge variant="outline" className="w-fit text-xs font-normal text-success">
          {skill.evidenceNote}
        </Badge>
      ) : null}
    </div>
  );
}
