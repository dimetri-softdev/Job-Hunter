"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "@/components/brand-logo";
import { ActionHint } from "@/components/action-hint";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  const { user, signOut, loading } = useAuth();

  const initial = user?.email ? user.email[0].toUpperCase() : "U";

  return (
    <header className="app-header h-14 shrink-0 border-b px-3 sm:h-16 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-full w-full max-w-[1600px] items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <BrandLogo compact className="size-9 md:hidden" />
          <BrandLogo className="hidden h-12 w-[252px] md:block" />
          <span className="text-sm font-extrabold tracking-tight text-blue-500 md:hidden">BOOGLE</span>
        </div>

        <div className="flex min-w-0 items-center gap-2 text-xs sm:gap-4">
          <ActionHint label="Share product feedback" className="hidden sm:inline-flex">
            <Link href="/feedback" className="transition-colors hover:text-blue-500">Share feedback</Link>
          </ActionHint>

          <ThemeToggle />

          {loading ? (
            <div className="h-8 w-28 animate-pulse rounded-full border border-[var(--app-border)] bg-[var(--app-surface-raised)]" />
          ) : user ? (
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <div className="flex min-w-0 items-center gap-2 rounded-full border border-[var(--app-border)] bg-[var(--app-surface-raised)] px-2 py-1 sm:px-2.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {initial}
                </div>
                <span className="hidden max-w-56 truncate font-mono sm:inline">
                  {user.email}
                </span>
              </div>

              <ActionHint label="Sign out of your account" className="inline-flex">
                <button
                  onClick={signOut}
                  title="Sign out"
                  className="rounded-lg border border-[var(--app-border)] bg-[var(--app-surface-raised)] px-2.5 py-1.5 text-[11px] transition-colors hover:border-slate-400"
                >
                  Sign Out
                </button>
              </ActionHint>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
