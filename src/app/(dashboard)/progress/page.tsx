import Link from "next/link";
import { CheckCircle2, ChevronRight, Circle, CircleDot, Clock, ExternalLink, Flame, TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { WeeklyReviewCard } from "@/components/progress/weekly-review-card";
import { WeeklyAssignmentCard } from "@/components/progress/weekly-assignment-card";
import { LinkedInCard } from "@/components/progress/linkedin-card";
import { NotesSearch } from "@/components/progress/notes-search";
import { PROGRESS_SECTIONS } from "@/config/nav";
import { PROJECT_STATUSES } from "@/lib/projects-types";
import { SKILL_LEVEL_LABELS } from "@/config/skills-catalog";
import { getProgressPageData } from "@/lib/progress-data";
import { PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function hours(minutes: number) {
  const h = Math.round((minutes / 60) * 10) / 10;
  return `${h}h`;
}

function Section({
  id,
  title,
  description,
  action,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex flex-col gap-4 border-t pt-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id={`${id}-title`} className="text-base font-semibold">
            {title}
          </h2>
          {description ? <p className="mt-0.5 text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-0.5 text-sm text-primary hover:underline">
      {children} <ChevronRight className="size-3.5" />
    </Link>
  );
}

export default async function ProgressPage() {
  const data = await getProgressPageData();
  const { stats, weekNumber, weekDays, review, assignment, linkedIn } = data;
  const weekMinutes = weekDays.reduce((sum, d) => sum + d.minutes, 0);
  const weekCompleted = weekDays.filter((d) => d.status === "completed").length;
  const activeProjects = data.projects.filter((p) => p.status !== "completed");
  const completedProjects = data.projects.length - activeProjects.length;
  const statusLabel = new Map(PROJECT_STATUSES.map((s) => [s.value, s.label]));

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader title="Progress" description={`Week ${weekNumber} · Day ${stats.currentDayNumber} of ${PROGRAM_LENGTH_DAYS}`} />

      {/* Learning progress */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={CheckCircle2}
          label="Days completed"
          value={String(stats.daysCompleted)}
          sublabel={`${stats.completionPercent}% of ${PROGRAM_LENGTH_DAYS}`}
        />
        <StatCard
          icon={Flame}
          label="Current streak"
          value={`${stats.currentStreak}d`}
          sublabel={`Longest: ${stats.longestStreak}d`}
        />
        <StatCard icon={Clock} label="Study time" value={hours(stats.totalMinutes)} sublabel="From the study timer" />
        <StatCard
          icon={TrendingUp}
          label={`Week ${weekNumber}`}
          value={`${weekCompleted}/${weekDays.length}`}
          sublabel={`days done · ${hours(weekMinutes)}`}
        />
      </div>

      <ol className="grid grid-cols-7 gap-1.5" aria-label={`Week ${weekNumber} days`}>
        {weekDays.map((d) => {
          const isToday = d.dayNumber === stats.currentDayNumber;
          const Icon = d.status === "completed" ? CheckCircle2 : d.status === "in_progress" ? CircleDot : Circle;
          return (
            <li key={d.dayNumber}>
              <Link
                href={isToday ? "/" : `/?day=${d.dayNumber}`}
                title={`Day ${d.dayNumber}: ${d.topic}`}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-md border px-1 py-2 text-xs transition-colors hover:bg-accent/50",
                  isToday && "border-primary bg-primary/10"
                )}
              >
                <span className="text-muted-foreground tabular-nums">
                  <span className="hidden sm:inline">Day </span>
                  {d.dayNumber}
                </span>
                <Icon
                  className={cn(
                    "size-4",
                    d.status === "completed"
                      ? "text-success"
                      : d.status === "in_progress"
                        ? "text-warning"
                        : "text-muted-foreground/50"
                  )}
                  aria-label={d.status.replace("_", " ")}
                />
              </Link>
            </li>
          );
        })}
      </ol>

      <Section
        id="review"
        title={`Week ${weekNumber} review`}
        description="Five short questions. Answers save as you type."
        action={<SectionLink href="/reviews">Past reviews</SectionLink>}
      >
        <WeeklyReviewCard review={review} />
      </Section>

      <Section
        id="assignment"
        title="Weekly assignment"
        description="This week's graded project. The AI mentor opens your links and grades the actual work."
        action={<SectionLink href="/assignments">All assignments</SectionLink>}
      >
        {assignment ? (
          <WeeklyAssignmentCard assignment={assignment} mentorConfigured={data.mentorConfigured} />
        ) : (
          <p className="text-sm text-muted-foreground">This week has no graded project or assessment day.</p>
        )}
      </Section>

      <Section
        id="linkedin"
        title={`LinkedIn post for week ${weekNumber}`}
        action={<SectionLink href="/linkedin">LinkedIn Studio</SectionLink>}
      >
        <LinkedInCard
          era={linkedIn.era}
          status={linkedIn.status}
          savedDraft={linkedIn.savedDraft}
          facts={linkedIn.facts}
          ownWords={{ learned: review.learned, built: review.built }}
        />
      </Section>

      <Section id="notes" title="Learning notes" action={<SectionLink href="/journal">Learning Journal</SectionLink>}>
        <NotesSearch notes={data.notes} />
      </Section>

      <Section id="building" title="Projects, skills & portfolio">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Projects</h3>
              <SectionLink href="/projects">Open</SectionLink>
            </div>
            {activeProjects.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {completedProjects > 0 ? `${completedProjects} completed, none in progress.` : "No projects yet."}
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5 text-sm">
                {activeProjects.slice(0, 5).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{p.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{statusLabel.get(p.status)}</span>
                  </li>
                ))}
                {completedProjects > 0 ? (
                  <li className="text-xs text-muted-foreground">+ {completedProjects} completed</li>
                ) : null}
              </ul>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Skills</h3>
              <SectionLink href="/skills">Open</SectionLink>
            </div>
            {data.skills.length === 0 ? (
              <p className="text-sm text-muted-foreground">No skills marked yet.</p>
            ) : (
              <ul className="flex flex-col gap-1.5 text-sm">
                {data.skills.slice(0, 6).map((s) => (
                  <li key={s.key} className="flex items-center justify-between gap-2">
                    <span className="truncate">{s.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{SKILL_LEVEL_LABELS[s.level]}</span>
                  </li>
                ))}
                {data.skills.length > 6 ? (
                  <li className="text-xs text-muted-foreground">+ {data.skills.length - 6} more</li>
                ) : null}
              </ul>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">GitHub</h3>
              <SectionLink href="/github">Open</SectionLink>
            </div>
            {data.repos.length === 0 ? (
              <p className="text-sm text-muted-foreground">No repositories added yet.</p>
            ) : (
              <ul className="flex flex-col gap-1.5 text-sm">
                {data.repos.slice(0, 5).map((r) => (
                  <li key={r.id} className="truncate">
                    {r.url ? (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-primary"
                      >
                        {r.name} <ExternalLink className="size-3" />
                      </a>
                    ) : (
                      r.name
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Section>

      <Section id="more" title="Everything else">
        <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {PROGRESS_SECTIONS.map((s) => {
            const Icon = s.icon;
            return (
              <li key={s.href}>
                <Link href={s.href} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent/50">
                  <Icon className="size-4 text-muted-foreground" /> {s.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}
