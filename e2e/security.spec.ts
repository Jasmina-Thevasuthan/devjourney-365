import { readFileSync } from "fs";
import { test, expect } from "@playwright/test";
import { DEMO_EMAIL, DEMO_PASSWORD } from "./fixtures";

// Talks to Supabase directly with the demo user's own session (anon key + user JWT — never the
// service role), proving Row Level Security itself blocks access to other users' rows.

function readEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
  return env;
}

const TABLES = [
  "daily_progress",
  "learning_sessions",
  "assignment_submissions",
  "weekly_reviews",
  "linkedin_posts",
  "projects",
  "skill_progress",
  "learning_journal",
  "github_repos",
] as const;

test("a signed-in user can only read and change their own private records", async ({ request }) => {
  const env = readEnv();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const auth = await request.post(`${url}/auth/v1/token?grant_type=password`, {
    headers: { apikey: anon, "Content-Type": "application/json" },
    data: { email: DEMO_EMAIL, password: DEMO_PASSWORD },
  });
  expect(auth.ok()).toBeTruthy();
  const { access_token: token, user } = await auth.json();
  const headers = { apikey: anon, Authorization: `Bearer ${token}` };

  // Reading: every private table returns only the demo user's own rows.
  for (const table of TABLES) {
    const res = await request.get(`${url}/rest/v1/${table}?select=user_id`, { headers });
    expect(res.ok(), `${table} read failed`).toBeTruthy();
    const rows: { user_id: string }[] = await res.json();
    for (const row of rows) expect(row.user_id, `${table} leaked another user's row`).toBe(user.id);
  }

  // Writing: an update aimed at everyone else's progress changes nothing.
  const update = await request.patch(`${url}/rest/v1/daily_progress?user_id=neq.${user.id}`, {
    headers: { ...headers, "Content-Type": "application/json", Prefer: "return=representation" },
    data: { notes: "should never be written" },
  });
  expect(update.ok()).toBeTruthy();
  expect(await update.json()).toEqual([]);

  // Inserting a row owned by someone else is rejected outright.
  const insert = await request.post(`${url}/rest/v1/daily_progress`, {
    headers: { ...headers, "Content-Type": "application/json" },
    data: { user_id: "00000000-0000-0000-0000-000000000000", day_number: 1 },
  });
  expect(insert.ok()).toBeFalsy();
});
