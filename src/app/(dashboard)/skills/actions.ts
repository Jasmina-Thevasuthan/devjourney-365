"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import type { SkillLevel } from "@/config/skills-catalog";

export async function setSkillLevelAction(skillKey: string, level: SkillLevel, evidenceNote: string) {
  if (level === "mastered" && !evidenceNote.trim()) {
    throw new Error("Mastered requires real evidence — link an assessment score or a project that proves it.");
  }

  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("skill_progress")
    .select("id")
    .eq("user_id", user.id)
    .eq("skill_key", skillKey)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("skill_progress")
      .update({ level, evidence_note: evidenceNote })
      .eq("id", existing.id);
  } else {
    await supabase
      .from("skill_progress")
      .insert({ user_id: user.id, skill_key: skillKey, level, evidence_note: evidenceNote });
  }

  revalidatePath("/skills");
}
