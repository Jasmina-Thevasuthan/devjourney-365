import { PageHeader } from "@/components/layout/page-header";
import { ReviewsExplorer } from "@/components/reviews/reviews-explorer";
import { getAllWeekSummaries } from "@/lib/week-summary";
import { getAllWeeklyReviews } from "@/lib/weekly-review-data";

export const dynamic = "force-dynamic";

export default async function WeeklyReviewsPage() {
  const [summaries, reviews] = await Promise.all([getAllWeekSummaries(), getAllWeeklyReviews()]);
  const weeks = summaries.map((summary) => ({ ...summary, ...reviews.get(summary.weekNumber)! }));
  const lockedCount = weeks.filter((w) => w.locked).length;

  return (
    <div>
      <PageHeader
        title="Weekly Reviews"
        description={`${lockedCount} of 52 weekly reviews locked in as a permanent record.`}
      />
      <ReviewsExplorer weeks={weeks} />
    </div>
  );
}
