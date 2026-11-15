import { PageHeader } from "@/components/layout/page-header";
import { RoadmapExplorer } from "@/components/roadmap/roadmap-explorer";
import { getRoadmapDays } from "@/lib/curriculum-data";
import { getLearnerStartDate } from "@/lib/profile-data";
import { getCurrentDayNumber, PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";

export const dynamic = "force-dynamic";

export default async function RoadmapPage() {
  const [days, startDate] = await Promise.all([getRoadmapDays(), getLearnerStartDate()]);
  const currentDayNumber = getCurrentDayNumber(startDate);
  const completedCount = days.filter((d) => d.progressStatus === "completed").length;

  return (
    <div className="mx-auto w-full max-w-4xl">
      <PageHeader
        title="365-Day Roadmap"
        description={`You're on Day ${currentDayNumber} of ${PROGRAM_LENGTH_DAYS} · ${completedCount} ${
          completedCount === 1 ? "day" : "days"
        } completed. Open a phase, then a week, then any day to read its full lesson.`}
      />
      <RoadmapExplorer days={days} currentDayNumber={currentDayNumber} />
    </div>
  );
}
