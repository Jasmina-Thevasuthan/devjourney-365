import { PageHeader } from "@/components/layout/page-header";
import { JournalExplorer } from "@/components/journal/journal-explorer";
import { getJournalEntries, getExistingJournalDays, getAllDayTopics } from "@/lib/journal-data";
import { getCurrentDayNumber } from "@/lib/learning-date";

export const dynamic = "force-dynamic";

export default async function LearningJournalPage() {
  const [entries, existingDaysSet, dayTopics] = await Promise.all([
    getJournalEntries(),
    getExistingJournalDays(),
    getAllDayTopics(),
  ]);
  const currentDayNumber = getCurrentDayNumber();

  return (
    <div>
      <PageHeader
        title="Learning Journal"
        description={`${entries.length} entries written so far.`}
      />
      <JournalExplorer
        entries={entries}
        currentDayNumber={currentDayNumber}
        existingDays={Array.from(existingDaysSet)}
        dayTopics={Array.from(dayTopics.entries())}
      />
    </div>
  );
}
