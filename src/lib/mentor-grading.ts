import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

/**
 * Strict Mentor: grades one submitted assignment with Claude.
 *
 * - Model: Claude Opus 5.5 with adaptive thinking (always on for this model) at high effort.
 * - The mentor opens the learner's GitHub / demo links itself with the server-side web fetch
 *   tool, so it grades the actual work, not a description of it.
 * - The answer comes back as JSON matching a fixed schema (structured outputs), validated again
 *   here with zod before anything is saved.
 * - Server-side refusal fallback is on ("default"), so a safety-classifier decline is retried on
 *   a fallback model inside the same request instead of failing the grade.
 * - If the mentor can't see enough of the work to judge it, it says so and no score is recorded.
 */

const MODEL = "claude-opus-5-5";

export type MentorInput = {
  dayNumber: number;
  assignmentTitle: string;
  assignmentDescription: string;
  deliverable: string;
  completionCriteria: string[];
  githubUrl: string;
  demoUrl: string;
  submissionNotes: string;
};

const MentorResultSchema = z.object({
  can_evaluate: z.boolean(),
  reason_if_not: z.string(),
  score: z.number(),
  summary: z.string(),
  criteria: z.array(z.object({ criterion: z.string(), met: z.boolean(), evidence: z.string() })),
  strengths: z.array(z.string()),
  revision_tasks: z.array(z.string()),
});

export type MentorResult = z.infer<typeof MentorResultSchema>;

// Structured outputs JSON schema (no numeric range keywords — the score is clamped in code).
const OUTPUT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["can_evaluate", "reason_if_not", "score", "summary", "criteria", "strengths", "revision_tasks"],
  properties: {
    can_evaluate: {
      type: "boolean",
      description: "False if you could not see enough of the actual work to grade it fairly.",
    },
    reason_if_not: { type: "string", description: "When can_evaluate is false: what you couldn't access. Otherwise empty." },
    score: { type: "integer", description: "0-100. Use 0 when can_evaluate is false." },
    summary: { type: "string", description: "Two or three plain sentences addressed to the learner." },
    criteria: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["criterion", "met", "evidence"],
        properties: {
          criterion: { type: "string" },
          met: { type: "boolean" },
          evidence: { type: "string", description: "What in the submitted work shows this, or what is missing." },
        },
      },
    },
    strengths: { type: "array", items: { type: "string" } },
    revision_tasks: {
      type: "array",
      items: { type: "string" },
      description: "Concrete, small fixes the learner should make. Required when the score is below 70.",
    },
  },
} as const;

const SYSTEM_PROMPT = `You are the Strict Mentor for DevJourney 365, a beginner's year-long path to becoming a full-stack AI developer.

You grade one assignment at a time against its completion criteria. Grade only work you have actually seen:
- Use the web_fetch tool to open the GitHub link and demo link the learner provides. For a GitHub repository, open the files that matter for this assignment (for example via their raw.githubusercontent.com or blob URLs linked from the repository page).
- The learner's own notes describe the work, but notes alone are not the work. Don't award credit for something you couldn't see.
- If you cannot open the links and the notes don't contain the work itself (for example pasted code), set can_evaluate to false, explain what you couldn't access, and give score 0.

Scoring (be honest, not generous): 90-100 Excellent, 80-89 Strong, 70-79 Acceptable, below 70 Needs Revision. 70 is the pass mark.
Judge each completion criterion separately as met or not met, citing evidence. Keep feedback specific, kind and short — this is a beginner. When the score is below 70, list the smallest concrete revision tasks that would get the work to a pass.`;

function buildUserMessage(input: MentorInput): string {
  const criteria = input.completionCriteria.map((c, i) => `${i + 1}. ${c}`).join("\n") || "(none listed)";
  return [
    `Assignment (Day ${input.dayNumber}): ${input.assignmentTitle}`,
    "",
    `What was asked:\n${input.assignmentDescription}`,
    "",
    `Expected deliverable:\n${input.deliverable}`,
    "",
    `Completion criteria:\n${criteria}`,
    "",
    "Learner's submission:",
    `- GitHub link: ${input.githubUrl || "(none)"}`,
    `- Demo link: ${input.demoUrl || "(none)"}`,
    `- Notes from the learner:\n${input.submissionNotes || "(none)"}`,
  ].join("\n");
}

export class MentorUnavailableError extends Error {}

export async function gradeWithMentor(input: MentorInput): Promise<MentorResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new MentorUnavailableError(
      "The AI mentor isn't set up yet. Add ANTHROPIC_API_KEY to .env.local and restart the app."
    );
  }

  const client = new Anthropic();

  let message: Anthropic.Beta.BetaMessage;
  try {
    // Streaming avoids HTTP timeouts while the mentor fetches pages and thinks.
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "high",
        format: { type: "json_schema", schema: OUTPUT_SCHEMA },
      },
      tools: [{ type: "web_fetch_20260209", name: "web_fetch", max_uses: 8 }],
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserMessage(input) }],
    });
    message = await stream.finalMessage();
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      throw new MentorUnavailableError("The Anthropic API key was rejected. Check ANTHROPIC_API_KEY in .env.local.");
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new MentorUnavailableError("The mentor is busy right now (rate limited). Try again in a minute.");
    }
    if (error instanceof Anthropic.APIError) {
      throw new MentorUnavailableError(`The mentor request failed (${error.status ?? "network"}): ${error.message}`);
    }
    throw new MentorUnavailableError("Couldn't reach the mentor. Check your internet connection and try again.");
  }

  if (message.stop_reason === "refusal") {
    throw new MentorUnavailableError("The mentor declined to grade this submission. Try rewording your notes.");
  }
  if (message.stop_reason === "max_tokens") {
    throw new MentorUnavailableError("The mentor's answer was cut off. Please try again.");
  }

  const text = message.content
    .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new MentorUnavailableError("The mentor's answer wasn't in the expected format. Please try again.");
  }
  const result = MentorResultSchema.safeParse(parsed);
  if (!result.success) {
    throw new MentorUnavailableError("The mentor's answer wasn't in the expected format. Please try again.");
  }

  return { ...result.data, score: Math.max(0, Math.min(100, Math.round(result.data.score))) };
}

/** Plain-text feedback stored in assignment_submissions.feedback (the existing column). */
export function formatMentorFeedback(result: MentorResult): string {
  const lines: string[] = [result.summary.trim()];
  if (result.criteria.length > 0) {
    lines.push("", "Criteria:");
    for (const c of result.criteria) lines.push(`${c.met ? "✓" : "✗"} ${c.criterion} — ${c.evidence}`);
  }
  if (result.strengths.length > 0) {
    lines.push("", "What worked:");
    for (const s of result.strengths) lines.push(`- ${s}`);
  }
  if (result.revision_tasks.length > 0) {
    lines.push("", "Revision tasks:");
    for (const t of result.revision_tasks) lines.push(`- ${t}`);
  }
  return lines.join("\n");
}
