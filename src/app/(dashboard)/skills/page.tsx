import { PageHeader } from "@/components/layout/page-header";
import { SkillsExplorer } from "@/components/skills/skills-explorer";
import { getSkillsWithProgress } from "@/lib/skills-data";

export const dynamic = "force-dynamic";

export default async function SkillsPage() {
  const skills = await getSkillsWithProgress();
  const masteredCount = skills.filter((s) => s.level === "mastered").length;

  return (
    <div>
      <PageHeader
        title="Skills"
        description={`${masteredCount} of ${skills.length} skills mastered. Mastered always requires real evidence.`}
      />
      <SkillsExplorer skills={skills} />
    </div>
  );
}
