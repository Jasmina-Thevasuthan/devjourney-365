import { PageHeader } from "@/components/layout/page-header";
import { RoadmapExplorer } from "@/components/roadmap/roadmap-explorer";
import { getCurriculumDays } from "@/lib/curriculum-data";
import { PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";

export const dynamic = "force-dynamic";

export default async function RoadmapPage() {
  const days = await getCurriculumDays();
  const completedCount = days.filter((d) => d.progressStatus === "completed").length;

  return (
    <div>
      <PageHeader
        title="365-Day Roadmap"
        description={`${days.length} of ${PROGRAM_LENGTH_DAYS} days written so far · ${completedCount} completed. Click any day to see its full plan.`}
      />
      <RoadmapExplorer days={days} />
    </div>
  );
}
