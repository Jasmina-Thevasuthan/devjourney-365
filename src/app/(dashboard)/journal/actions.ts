"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/current-user";

export type JournalFields = {
  notes: string;
  keyConcepts: string;
  challenges: string;
  mistakes: string;
  solutions: string;
  aiAssistance: string;
  independentWork: string;
  confidenceScore: number | null;
  tomorrowPlan: string;
};

export async function saveJournalEntryAction(dayNumber: number, fields: JournalFields) {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("learning_journal")
    .select("id")
    .eq("user_id", user.id)
    .eq("day_number", dayNumber)
    .maybeSingle();

  const payload = {
    notes: fields.notes,
    key_concepts: fields.keyConcepts,
    challenges: fields.challenges,
    mistakes: fields.mistakes,
    solutions: fields.solutions,
    ai_assistance: fields.aiAssistance,
    independent_work: fields.independentWork,
    confidence_score: fields.confidenceScore,
    tomorrow_plan: fields.tomorrowPlan,
  };

  if (existing) {
    await supabase.from("learning_journal").update(payload).eq("id", existing.id);
  } else {
    await supabase.from("learning_journal").insert({ user_id: user.id, day_number: dayNumber, ...payload });
  }

  revalidatePath("/journal");
}

export async function deleteJournalEntryAction(id: string) {
  const user = await getCurrentUser();
  const supabase = await createClient();
  await supabase.from("learning_journal").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/journal");
}
