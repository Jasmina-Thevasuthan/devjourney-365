import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { getDashboardData } from "@/lib/dashboard-data";
import { formatLearningDate, getDateForDay } from "@/lib/learning-date";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const dashboard = await getDashboardData();

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar dayNumber={dashboard.currentDayNumber} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          userEmail={user.email ?? ""}
          displayName={(user.user_metadata?.display_name as string | undefined) ?? "Learner"}
          completionPercent={dashboard.completionPercent}
          dayNumber={dashboard.currentDayNumber}
          dateLabel={formatLearningDate(getDateForDay(dashboard.currentDayNumber, dashboard.startDate))}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
