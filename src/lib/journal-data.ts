import "server-only";
import { createAdminClient, DEMO_USER_ID } from "@/lib/supabase/admin";

export type JournalEntry = {
  id: string;
  dayNumber: number;
  topic: string;
  notes: string;
  keyConcepts: string;
  challenges: string;
  mistakes: string;
  solutions: string;
  aiAssistance: string;
  independentWork: string;
  confidenceScore: number | null;
  tomorrowPlan: string;
  createdAt: string;
};

export async function getJournalEntries(): Promise<JournalEntry[]> {
  const supabase = createAdminClient();

  const { data: entries } = await supabase
    .from("learning_journal")
    .select("*")
    .eq("user_id", DEMO_USER_ID)
    .order("day_number", { ascending: false });

  if (!entries || entries.length === 0) return [];

  const dayNumbers = entries.map((e) => e.day_number);
  const { data: days } = await supabase.from("curriculum_days").select("day_number, topic").in("day_number", dayNumbers);
  const topicByDay = new Map(days?.map((d) => [d.day_number, d.topic]) ?? []);

  return entries.map((e) => ({
    id: e.id,
    dayNumber: e.day_number,
    topic: topicByDay.get(e.day_number) ?? "Untitled day",
    notes: e.notes ?? "",
    keyConcepts: e.key_concepts ?? "",
    challenges: e.challenges ?? "",
    mistakes: e.mistakes ?? "",
    solutions: e.solutions ?? "",
    aiAssistance: e.ai_assistance ?? "",
    independentWork: e.independent_work ?? "",
    confidenceScore: e.confidence_score,
    tomorrowPlan: e.tomorrow_plan ?? "",
    createdAt: e.created_at,
  }));
}

export async function getExistingJournalDays(): Promise<Set<number>> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("learning_journal").select("day_number").eq("user_id", DEMO_USER_ID);
  return new Set((data ?? []).map((d) => d.day_number));
}
