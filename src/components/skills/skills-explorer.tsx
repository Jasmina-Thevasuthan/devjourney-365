import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SkillRow } from "@/components/skills/skill-row";
import { SKILL_CATEGORIES } from "@/config/skills-catalog";
import type { SkillWithProgress } from "@/lib/skills-data";

export function SkillsExplorer({ skills }: { skills: SkillWithProgress[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {SKILL_CATEGORIES.map((category) => {
        const categorySkills = skills.filter((s) => s.category === category);
        const masteredCount = categorySkills.filter((s) => s.level === "mastered").length;
        return (
          <Card key={category}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <span>{category}</span>
                <Badge variant="outline" className="font-normal text-muted-foreground">
                  {masteredCount}/{categorySkills.length} mastered
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {categorySkills.map((skill) => (
                <SkillRow key={skill.key} skill={skill} />
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
