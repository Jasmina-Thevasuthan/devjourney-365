import { redirect } from "next/navigation";

// Coding Challenges was only ever a placeholder pointing elsewhere. Practice now lives on Today,
// so the old URL forwards there instead of breaking any saved bookmark.
export default function ChallengesPage() {
  redirect("/");
}
