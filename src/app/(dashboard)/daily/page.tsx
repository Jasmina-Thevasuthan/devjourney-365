import { redirect } from "next/navigation";

// Daily Learning now lives on Today (`/`). Old links like /daily?day=12 keep working.
export default async function DailyLearningPage({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  const { day } = await searchParams;
  const dayNumber = day ? parseInt(day, 10) : NaN;
  redirect(Number.isFinite(dayNumber) ? `/?day=${dayNumber}` : "/");
}
