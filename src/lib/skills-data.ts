import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { SKILLS_CATALOG, type SkillLevel, type SkillDefinition } from "@/config/skills-catalog";

export type SkillWithProgress = SkillDefinition & {
  level: SkillLevel;
  evidenceNote: string;
};

export async function getSkillsWithProgress(): Promise<SkillWithProgress[]> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data } = await supabase.from("skill_progress").select("*").eq("user_id", user.id);

  const progressByKey = new Map(data?.map((row) => [row.skill_key, row]) ?? []);

  return SKILLS_CATALOG.map((skill) => {
    const progress = progressByKey.get(skill.key);
    return {
      ...skill,
      level: (progress?.level as SkillLevel) ?? "not_started",
      evidenceNote: progress?.evidence_note ?? "",
    };
  });
}
