import { readdirSync, readFileSync } from "fs";
import { join } from "path";
import { createClient } from "@supabase/supabase-js";
import { loadEnvLocal } from "./load-env";
import { CurriculumPhaseFileSchema, type CurriculumDay } from "../curriculum/schema";

loadEnvLocal();

const PHASES_DIR = join(__dirname, "..", "curriculum", "phases");

function toRow(day: CurriculumDay, phaseNumber: number) {
  return {
    day_number: day.dayNumber,
    phase_number: phaseNumber,
    day_type: day.dayType,
    topic: day.topic,
    subtopic: day.subtopic ?? null,
    objectives: day.objectives,
    concepts: day.concepts,
    tasks: day.tasks,
    exercises: day.exercises,
    assignment_title: day.assignmentTitle,
    assignment_description: day.assignmentDescription,
    deliverable: day.deliverable,
    estimated_minutes: day.estimatedMinutes,
    difficulty: day.difficulty,
    prerequisites: day.prerequisites,
    resources: day.resources,
    completion_criteria: day.completionCriteria,
    self_assessment_questions: day.selfAssessmentQuestions,
  };
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Is .env.local set up?");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

  const files = readdirSync(PHASES_DIR).filter((f) => f.endsWith(".json")).sort();
  if (files.length === 0) {
    console.error("❌ No curriculum phase files found in curriculum/phases/.");
    process.exit(1);
  }

  let totalSeeded = 0;

  for (const file of files) {
    const raw = JSON.parse(readFileSync(join(PHASES_DIR, file), "utf-8"));
    const result = CurriculumPhaseFileSchema.safeParse(raw);
    if (!result.success) {
      console.error(`❌ ${file} failed validation — run \`npm run curriculum:validate\` for details.`);
      process.exit(1);
    }

    const phase = result.data;
    const rows = phase.days.map((day) => toRow(day, phase.phaseNumber));

    const { error } = await supabase.from("curriculum_days").upsert(rows, { onConflict: "day_number" });
    if (error) {
      console.error(`❌ Failed to seed ${file}:`, error.message);
      process.exit(1);
    }

    console.log(`✔ Seeded ${rows.length} day(s) from ${file} (Phase ${phase.phaseNumber}: ${phase.title})`);
    totalSeeded += rows.length;
  }

  console.log(`\n✅ Curriculum seed complete. ${totalSeeded} day(s) seeded.`);
}

main();
