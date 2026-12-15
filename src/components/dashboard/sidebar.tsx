"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  BarChart3,
  Compass,
  Briefcase,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MessageSquareText,
  FileText,
  CreditCard,
  Bot,
  Video,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ActionHint } from "@/components/action-hint";

const navItems = [
  {
    section: "Workspace",
    name: "Career dashboard",
    description: "Your next steps and current progress",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    section: "Workspace",
    name: "Job applications",
    description: "Saved jobs, status, and follow-ups",
    href: "/applications",
    icon: Briefcase,
  },
  {
    section: "Workspace",
    name: "Search insights",
    description: "Patterns in your job search",
    href: "/analytics",
    icon: BarChart3,
  },
  {
    section: "Career tools",
    name: "Learning plans",
    description: "Learning plans and project tasks",
    href: "/roadmaps",
    icon: Compass,
  },
  {
    section: "Career tools",
    name: "Interview practice",
    description: "Practice any role with voice and AI coaching",
    href: "/interview-practice",
    icon: Video,
  },
  {
    section: "Career tools",
    name: "Resume update",
    description: "Create a role-specific resume draft",
    href: "/resume-update",
    icon: FileText,
  },
  {
    section: "Career tools",
    name: "Cover letter",
    description: "Generate a tailored cover letter",
    href: "/cover-letter",
    icon: FileText,
  },
  {
    section: "Career tools",
    name: "AI assistant",
    description: "Product help and career guidance",
    href: "/assistant",
    icon: Bot,
  },
  {
    section: "Account",
    name: "Plans & usage",
    description: "Your access, plan limits, and billing status",
    href: "/billing",
    icon: CreditCard,
  },
  {
    section: "Account",
    name: "Account settings",
    description: "Your profile and account preferences",
    href: "/settings",
    icon: Settings,
  },
  {
    section: "Account",
    name: "Send feedback",
    description: "Send an idea or report an issue",
    href: "/feedback",
    icon: MessageSquareText,
  },
];

const mobilePrimaryHrefs = [
  "/dashboard",
  "/applications",
  "/roadmaps",
  "/interview-practice",
];

function isItemActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <aside
        className={`relative z-30 hidden h-full shrink-0 overflow-hidden border-r border-[var(--app-border)] bg-[var(--app-surface)] transition-[width,border-color] duration-300 ease-in-out md:block ${
          collapsed ? "w-0 border-transparent" : "w-[4.75rem] md:w-64"
        }`}
      >
        <div
          className={`flex h-full w-[4.75rem] flex-col transition-[transform,opacity] duration-300 ease-in-out md:w-64 ${
            collapsed
              ? "pointer-events-none -translate-x-full opacity-0"
              : "translate-x-0 opacity-100"
          }`}
          aria-hidden={collapsed}
          inert={collapsed}
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--app-border)] px-1 md:px-4">
            <div className="flex min-w-0 items-center gap-2 overflow-hidden">
              <BrandLogo compact className="size-9 md:hidden" />
              <div className="hidden min-w-0 md:block">
                <BrandLogo className="h-11 w-[198px]" />
                <p className="mt-0.5 pl-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--app-muted)]">
                  Career workspace
                </p>
              </div>
            </div>

            <ActionHint
              placement="right"
              label="Hide the dashboard navigation"
              className="inline-flex"
            >
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                className="rounded-lg p-1 text-[var(--app-muted)] transition-colors hover:bg-[var(--app-surface-raised)] hover:text-[var(--app-text)] md:p-1.5"
                aria-label="Hide dashboard navigation"
              >
                <ChevronLeft className="h-3.5 w-3.5 md:h-4 md:w-4" />
              </button>
            </ActionHint>
          </div>

          <nav
            className="flex-1 space-y-4 overflow-y-auto px-2 py-4 md:px-3"
            aria-label="Dashboard navigation"
          >
            {navItems.map((item, index) => {
              const isActive = isItemActive(pathname, item.href);
              const Icon = item.icon;
              const showSection = index === 0 || navItems[index - 1].section !== item.section;

              return (
                <div key={item.name}>
                  {showSection ? (
                    <p className="mb-2 hidden px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--app-muted)] md:block">
                      {item.section}
                    </p>
                  ) : null}
                  <ActionHint
                    label={item.description}
                    placement="right"
                    className="block w-full"
                  >
                    <Link
                      href={item.href}
                      title={`${item.name}: ${item.description}`}
                      aria-current={isActive ? "page" : undefined}
                      className={`group relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-center text-[9px] font-semibold leading-tight transition-all duration-200 md:min-h-0 md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-left md:text-sm ${
                        isActive
                          ? "border-blue-500/30 bg-gradient-to-r from-blue-500/15 to-sky-400/5 text-blue-700 shadow-sm shadow-blue-950/5 dark:text-blue-200"
                          : "border-transparent text-[var(--app-muted)] hover:border-[var(--app-border)] hover:bg-[var(--app-surface-raised)] hover:text-[var(--app-text)]"
                      }`}
                    >
                      <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors md:size-9 ${
                        isActive
                          ? "bg-blue-600 text-white shadow-sm shadow-blue-900/15"
                          : "bg-[var(--app-surface-raised)] text-[var(--app-muted)] group-hover:text-[var(--app-text)]"
                      }`}>
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 md:block">
                        <span className="block truncate">{item.name}</span>
                        <span className="mt-0.5 hidden truncate text-[10px] font-normal text-[var(--app-muted)] md:block">
                          {item.description}
                        </span>
                      </span>
                    </Link>
                  </ActionHint>
                </div>
              );
            })}
          </nav>
          <div className="hidden border-t border-[var(--app-border)] bg-[var(--app-surface-raised)]/60 px-4 py-4 md:block">
            <div className="flex items-center gap-2.5">
              <BrandLogo compact className="size-8 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-wide text-[var(--app-text)]">
                  Your future, in motion.
                </p>
                <p className="mt-0.5 text-[10px] text-[var(--app-muted)]">
                  Build. Grow. Evolve.
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {collapsed ? (
        <ActionHint
          placement="right"
          label="Show dashboard navigation"
          className="fixed left-0 top-20 z-50"
        >
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="rounded-r-lg border border-l-0 border-[var(--app-border)] bg-[var(--app-surface-raised)] p-2 text-[var(--app-text)] shadow-lg transition-colors hover:bg-blue-600 hover:text-white"
            aria-label="Show dashboard navigation"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </ActionHint>
      ) : null}
    </>
  );
}

export function MobileNavigation() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const primaryItems = navItems.filter((item) =>
    mobilePrimaryHrefs.includes(item.href),
  );
  const moreItems = navItems.filter(
    (item) => !mobilePrimaryHrefs.includes(item.href),
  );
  const moreIsActive = moreItems.some((item) =>
    isItemActive(pathname, item.href),
  );

  return (
    <nav
      className="w-full shrink-0 border-b border-[var(--app-border)] bg-[var(--app-surface)] px-2 py-2 md:hidden"
      aria-label="Dashboard navigation"
    >
      <div className="grid grid-cols-5 gap-1">
        {primaryItems.map((item) => {
          const isActive = isItemActive(pathname, item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              title={item.description}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-1.5 text-center text-[10px] font-semibold leading-tight transition-colors ${
                isActive
                  ? "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-900/15"
                  : "border-transparent text-[var(--app-muted)] hover:bg-[var(--app-surface-raised)] hover:text-[var(--app-text)]"
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="w-full truncate">
                {item.href === "/dashboard"
                  ? "Home"
                  : item.href === "/applications"
                    ? "Applications"
                    : item.href === "/roadmaps"
                      ? "Learning"
                      : "Interviews"}
              </span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen((open) => !open)}
          aria-expanded={moreOpen}
          aria-controls="mobile-more-navigation"
          className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-1.5 text-[10px] font-semibold transition-colors ${
            moreIsActive || moreOpen
              ? "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-200"
              : "border-transparent text-[var(--app-muted)] hover:bg-[var(--app-surface-raised)] hover:text-[var(--app-text)]"
          }`}
        >
          <ChevronDown
            className={`size-4 transition-transform ${moreOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
          More
        </button>
      </div>

      {moreOpen ? (
        <div
          id="mobile-more-navigation"
          className="mt-2 grid grid-cols-2 gap-2 border-t border-[var(--app-border)] pt-2"
        >
          {moreItems.map((item) => {
            const isActive = isItemActive(pathname, item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                title={item.description}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setMoreOpen(false)}
                className={`flex min-h-11 min-w-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-[var(--app-border)] bg-[var(--app-surface-raised)] text-[var(--app-muted)] hover:text-[var(--app-text)]"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </div>
      ) : null}
    </nav>
  );
}
