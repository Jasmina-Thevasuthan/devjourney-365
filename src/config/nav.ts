import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Map,
  BookOpenCheck,
  ClipboardList,
  Swords,
  FolderKanban,
  Sparkles,
  CalendarCheck,
  Share2,
  FolderGit2,
  NotebookPen,
  BarChart3,
  Settings,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
};

export const NAV_ITEMS: NavItem[] = [
  { title: "Overview", href: "/", icon: LayoutDashboard, description: "Your learning command center" },
  { title: "365-Day Roadmap", href: "/roadmap", icon: Map, description: "The full curriculum, phase by phase" },
  { title: "Daily Learning", href: "/daily", icon: BookOpenCheck, description: "Today's focus and tasks" },
  { title: "Assignments", href: "/assignments", icon: ClipboardList, description: "Submit and track graded work" },
  { title: "Coding Challenges", href: "/challenges", icon: Swords, description: "Sharpen problem-solving skills" },
  { title: "Projects", href: "/projects", icon: FolderKanban, description: "Build and ship real projects" },
  { title: "Skills", href: "/skills", icon: Sparkles, description: "Track mastery across domains" },
  { title: "Weekly Reviews", href: "/reviews", icon: CalendarCheck, description: "Reflect and lock in progress" },
  { title: "LinkedIn Studio", href: "/linkedin", icon: Share2, description: "Learning in public, every week" },
  { title: "GitHub Portfolio", href: "/github", icon: FolderGit2, description: "Your public body of work" },
  { title: "Learning Journal", href: "/journal", icon: NotebookPen, description: "Daily notes and reflections" },
  { title: "Analytics", href: "/analytics", icon: BarChart3, description: "Real progress, real numbers" },
  { title: "Settings", href: "/settings", icon: Settings, description: "Configure your program" },
];
