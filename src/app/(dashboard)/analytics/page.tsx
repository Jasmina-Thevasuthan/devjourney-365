import { TrendingUp, Flame, Trophy, CheckCircle2, FolderKanban, Share2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/dashboard/stat-card";
import { SimpleBarChart } from "@/components/analytics/simple-bar-chart";
import { getDashboardData } from "@/lib/dashboard-data";
import { getAnalyticsData } from "@/lib/analytics-data";
import { PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const [dashboard, analytics] = await Promise.all([getDashboardData(), getAnalyticsData()]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Analytics" description="Every number here comes from your real recorded progress." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={TrendingUp} label="Program Completion" value={`${dashboard.completionPercent}%`} sublabel={`${dashboard.daysCompleted}/${PROGRAM_LENGTH_DAYS} days`} />
        <StatCard icon={Flame} label="Current Streak" value={`${dashboard.currentStreak}d`} />
        <StatCard icon={Trophy} label="Longest Streak" value={`${dashboard.longestStreak}d`} />
        <StatCard icon={CheckCircle2} label="Total Hours" value={`${Math.round(dashboard.totalMinutes / 60)}h`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Learning Hours</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="daily">
            <TabsList>
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>
            <TabsContent value="daily" className="pt-4">
              <SimpleBarChart data={analytics.dailyHours} unit="h" />
            </TabsContent>
            <TabsContent value="weekly" className="pt-4">
              <SimpleBarChart data={analytics.weeklyHours} unit="h" />
            </TabsContent>
            <TabsContent value="monthly" className="pt-4">
              <SimpleBarChart data={analytics.monthlyHours} unit="h" />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Skills Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <SimpleBarChart data={analytics.skillLevelCounts} unit="skills" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Assignment Performance by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <SimpleBarChart data={analytics.assignmentCategoryPerformance} unit="avg score" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Assessment Scores Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <SimpleBarChart data={analytics.assessmentScores} unit="score" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FolderKanban className="size-4" /> Project Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SimpleBarChart data={analytics.projectStatusCounts} unit="project(s)" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Share2 className="size-4" /> LinkedIn Publishing Consistency
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {analytics.linkedIn.publishedCount} of {analytics.linkedIn.weeksElapsed} elapsed week(s) published
            {analytics.linkedIn.weeksElapsed > 0
              ? ` (${Math.round((analytics.linkedIn.publishedCount / analytics.linkedIn.weeksElapsed) * 100)}%)`
              : ""}
            .
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
