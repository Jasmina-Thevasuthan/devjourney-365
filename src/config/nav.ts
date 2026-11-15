import type { LucideIcon } from "lucide-react";
import {
  Sun,
  Map,
  BookOpenCheck,
  ClipboardList,
  FolderKanban,
  Sparkles,
  CalendarCheck,
  Share2,
  FolderGit2,
  NotebookPen,
  BarChart3,
  TrendingUp,
  Settings,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
  /** Older routes that now live under this section, so the sidebar highlights the right item. */
  matches?: string[];
};

/** The four main sections shown in the sidebar. */
export const NAV_ITEMS: NavItem[] = [
  { title: "Today", href: "/", icon: Sun, description: "What to learn, practise and save today", matches: ["/daily"] },
  { title: "Roadmap", href: "/roadmap", icon: Map, description: "The full 365-day curriculum, phase by phase" },
  {
    title: "Progress",
    href: "/progress",
    icon: TrendingUp,
    description: "Reviews, assignments, LinkedIn, projects, skills and journal",
    matches: ["/reviews", "/assignments", "/linkedin", "/projects", "/skills", "/journal", "/github", "/analytics"],
  },
  { title: "Settings", href: "/settings", icon: Settings, description: "Account, start date, daily target and theme" },
];

/**
 * Every existing page that now lives inside Progress. These routes are unchanged — they are just
 * reached from the Progress page instead of the sidebar.
 */
export const PROGRESS_SECTIONS: NavItem[] = [
  { title: "Weekly Reviews", href: "/reviews", icon: CalendarCheck, description: "Reflect on the week and lock it in" },
  { title: "Assignments", href: "/assignments", icon: ClipboardList, description: "Submit and grade your work" },
  { title: "LinkedIn Studio", href: "/linkedin", icon: Share2, description: "This week's post, drafted from real progress" },
  { title: "Projects", href: "/projects", icon: FolderKanban, description: "What you're building and its status" },
  { title: "Skills", href: "/skills", icon: Sparkles, description: "Skills you're developing" },
  { title: "Learning Journal", href: "/journal", icon: NotebookPen, description: "Searchable notes and reflections" },
  { title: "GitHub Portfolio", href: "/github", icon: FolderGit2, description: "Your public repositories" },
  { title: "Analytics", href: "/analytics", icon: BarChart3, description: "Hours and scores over time" },
];

/** Everything the topbar search can jump to. */
export const SEARCHABLE_SECTIONS: NavItem[] = [
  ...NAV_ITEMS,
  { title: "Daily Learning", href: "/daily", icon: BookOpenCheck, description: "Today's lesson, checklist and notes" },
  ...PROGRESS_SECTIONS,
];

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)) return true;
  return (item.matches ?? []).some((prefix) => pathname.startsWith(prefix));
}
