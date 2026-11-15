import "server-only";
import { startOfDay, subDays, format, isSameDay } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { getCurrentDayNumber, getDateForDay, parseStartDate, DEFAULT_START_DATE, PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";

export type DayActivity = {
  dayNumber: number;
  date: Date;
  status: "not_started" | "in_progress" | "completed";
  minutes: number;
};

export type DashboardData = {
  startDate: Date;
  currentDayNumber: number;
  dailyTargetMinutes: number;
  weeklyTargetMinutes: number;
  daysCompleted: number;
  completionPercent: number;
  currentStreak: number;
  longestStreak: number;
  totalMinutes: number;
  weeklyMinutes: number;
  last7Days: { date: Date; label: string; minutes: number; completed: boolean }[];
  heatmap: DayActivity[];
};

export async function getDashboardData(): Promise<DashboardData> {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [{ data: profile }, { data: progressRows }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("daily_progress").select("*").eq("user_id", user.id),
  ]);

  const startDate = profile ? parseStartDate(profile.start_date) : DEFAULT_START_DATE;
  const dailyTargetMinutes = profile?.daily_target_minutes ?? 180;
  const weeklyTargetMinutes = profile?.weekly_target_minutes ?? 1260;
  const currentDayNumber = getCurrentDayNumber(startDate);

  const progressByDay = new Map(progressRows?.map((row) => [row.day_number, row]) ?? []);

  const heatmap: DayActivity[] = [];
  for (let day = 1; day <= currentDayNumber; day++) {
    const row = progressByDay.get(day);
    heatmap.push({
      dayNumber: day,
      date: getDateForDay(day, startDate),
      status: (row?.status as DayActivity["status"]) ?? "not_started",
      minutes: row?.actual_minutes ?? 0,
    });
  }

  const daysCompleted = heatmap.filter((d) => d.status === "completed").length;
  const completionPercent = Math.round((daysCompleted / PROGRAM_LENGTH_DAYS) * 1000) / 10;
  const totalMinutes = heatmap.reduce((sum, d) => sum + d.minutes, 0);

  // Today still being in progress doesn't break the streak — it only counts from yesterday back
  // until today is completed. A missed past day does break it.
  let currentStreak = 0;
  const lastIndex = heatmap.length - 1;
  const startIndex = lastIndex >= 0 && heatmap[lastIndex].status !== "completed" ? lastIndex - 1 : lastIndex;
  for (let i = startIndex; i >= 0; i--) {
    if (heatmap[i].status === "completed") currentStreak++;
    else break;
  }

  let longestStreak = 0;
  let running = 0;
  for (const day of heatmap) {
    if (day.status === "completed") {
      running++;
      longestStreak = Math.max(longestStreak, running);
    } else {
      running = 0;
    }
  }

  const today = startOfDay(new Date());
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(today, 6 - i);
    const match = heatmap.find((d) => isSameDay(d.date, date));
    return {
      date,
      label: format(date, "EEE"),
      minutes: match?.minutes ?? 0,
      completed: match?.status === "completed",
    };
  });

  const weekStart = subDays(today, 6);
  const weeklyMinutes = heatmap
    .filter((d) => d.date >= weekStart && d.date <= today)
    .reduce((sum, d) => sum + d.minutes, 0);

  return {
    startDate,
    currentDayNumber,
    dailyTargetMinutes,
    weeklyTargetMinutes,
    daysCompleted,
    completionPercent,
    currentStreak,
    longestStreak,
    totalMinutes,
    weeklyMinutes,
    last7Days,
    heatmap,
  };
}
