import Link from "next/link";
import { Flame } from "lucide-react";
import { NavList } from "@/components/layout/nav-list";
import { getCurrentDayNumber } from "@/lib/learning-date";
import { getPhaseForDay } from "@/config/phases";

export function Sidebar() {
  const dayNumber = getCurrentDayNumber();
  const phase = getPhaseForDay(dayNumber);

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Flame className="size-4.5" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-semibold text-sidebar-foreground">DevJourney</span>
            <span className="text-xs text-sidebar-foreground/50">365</span>
          </span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        <NavList />
      </div>

      {phase ? (
        <div className="border-t border-sidebar-border p-4">
          <p className="text-xs font-medium text-sidebar-foreground/50">Current phase</p>
          <p className="mt-1 text-sm font-medium text-sidebar-foreground">
            Phase {phase.number} · {phase.title}
          </p>
        </div>
      ) : null}
    </aside>
  );
}
