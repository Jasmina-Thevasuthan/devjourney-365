"use client";

import * as React from "react";
import Link from "next/link";
import { Flame, LogOut, Menu, Settings, User } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { NavList } from "@/components/layout/nav-list";
import { GlobalSearch } from "@/components/layout/global-search";
import { ThemeToggle } from "@/components/theme-toggle";
import { signOutAction } from "@/app/(dashboard)/settings/actions";
import { getCurrentDayNumber, getDateForDay, formatLearningDate, PROGRAM_LENGTH_DAYS } from "@/lib/learning-date";

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Topbar({
  userEmail,
  displayName,
  completionPercent,
}: {
  userEmail: string;
  displayName: string;
  completionPercent: number;
}) {
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();
  const dayNumber = getCurrentDayNumber();
  const today = getDateForDay(dayNumber);

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:px-6">
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="shrink-0 md:hidden" aria-label="Open navigation">
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="h-16 justify-center border-b px-5">
            <SheetTitle className="flex items-center gap-2.5 text-left">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Flame className="size-4.5" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-sm font-semibold">DevJourney</span>
                <span className="text-xs text-muted-foreground">365</span>
              </span>
            </SheetTitle>
          </SheetHeader>
          <div className="py-2">
            <NavList onNavigate={() => setSheetOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="hidden items-center gap-3 lg:flex">
        <Badge variant="secondary" className="gap-1.5 px-2.5 py-1 font-medium">
          Day {dayNumber} <span className="text-muted-foreground">/ {PROGRAM_LENGTH_DAYS}</span>
        </Badge>
        <span className="text-sm text-muted-foreground">{formatLearningDate(today)}</span>
        <div className="flex items-center gap-2 border-l pl-3">
          <Progress value={completionPercent} className="h-1.5 w-20" />
          <span className="text-xs font-medium text-muted-foreground">{completionPercent}% complete</span>
        </div>
      </div>

      <div className="flex flex-1 justify-end sm:justify-center">
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-1">
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 px-1.5 sm:px-2.5">
              <Avatar className="size-7">
                <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                  {initialsFor(displayName)}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium sm:inline">{displayName}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{userEmail}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <User className="size-4" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="size-4" /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={isPending}
              onSelect={(e) => {
                e.preventDefault();
                startTransition(() => signOutAction());
              }}
            >
              <LogOut className="size-4" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
