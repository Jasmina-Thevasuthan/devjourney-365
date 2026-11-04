"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient, DEMO_USER_ID } from "@/lib/supabase/admin";
import type { SkillLevel } from "@/config/skills-catalog";

export async function setSkillLevelAction(skillKey: string, level: SkillLevel, evidenceNote: string) {
  if (level === "mastered" && !evidenceNote.trim()) {
    throw new Error("Mastered requires real evidence — link an assessment score or a project that proves it.");
  }

  const supabase = createAdminClient();
  const { data: existing } = await supabase
    .from("skill_progress")
    .select("id")
    .eq("user_id", DEMO_USER_ID)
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
      .insert({ user_id: DEMO_USER_ID, skill_key: skillKey, level, evidence_note: evidenceNote });
  }

  revalidatePath("/skills");
}
