import { readdirSync, readFileSync } from "fs";
import { join } from "path";
import { CurriculumPhaseFileSchema } from "../curriculum/schema";

const PHASES_DIR = join(__dirname, "..", "curriculum", "phases");

function fail(message: string): never {
  console.error(`\n❌ ${message}`);
  process.exit(1);
}

function main() {
  const files = readdirSync(PHASES_DIR).filter((f) => f.endsWith(".json"));
  if (files.length === 0) fail("No curriculum phase files found.");

  const seenDayNumbers = new Set<number>();
  const seenTopics = new Map<string, number>();
  let totalDays = 0;

  for (const file of files.sort()) {
    const raw = JSON.parse(readFileSync(join(PHASES_DIR, file), "utf-8"));
    const result = CurriculumPhaseFileSchema.safeParse(raw);

    if (!result.success) {
      console.error(`\n❌ ${file} failed schema validation:`);
      for (const issue of result.error.issues) {
        console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
      }
      process.exit(1);
    }

    const phase = result.data;
    const expectedDayCount = phase.endDay - phase.startDay + 1;
    if (phase.days.length !== expectedDayCount) {
      fail(
        `${file}: expected ${expectedDayCount} days (day ${phase.startDay}-${phase.endDay}) but found ${phase.days.length}.`
      );
    }

    for (const day of phase.days) {
      if (day.dayNumber < phase.startDay || day.dayNumber > phase.endDay) {
        fail(`${file}: day ${day.dayNumber} is outside phase range ${phase.startDay}-${phase.endDay}.`);
      }
      if (seenDayNumbers.has(day.dayNumber)) {
        fail(`Duplicate day number ${day.dayNumber} found (in ${file}).`);
      }
      seenDayNumbers.add(day.dayNumber);
      totalDays++;

      const topicKey = day.topic.trim().toLowerCase();
      if (seenTopics.has(topicKey)) {
        fail(
          `Duplicate topic "${day.topic}" on day ${day.dayNumber} (first used on day ${seenTopics.get(topicKey)}).`
        );
      }
      seenTopics.set(topicKey, day.dayNumber);
    }

    console.log(`✔ ${file}: ${phase.days.length} days valid (Phase ${phase.phaseNumber}: ${phase.title})`);
  }

  console.log(`\n✅ Curriculum validation passed. ${totalDays} day(s) validated across ${files.length} phase file(s).`);
}

main();
