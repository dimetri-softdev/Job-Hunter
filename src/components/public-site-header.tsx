import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ActionHint } from "@/components/action-hint";
import { ThemeToggle } from "@/components/theme-toggle";

export function PublicSiteHeader() {
  return (
    <header className="app-header border-b">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-10 lg:px-16">
        <Link href="/" className="inline-flex items-center gap-3">
          <BrandLogo className="hidden sm:block" alt="BOOGLE" />
          <BrandLogo compact className="sm:hidden" alt="BOOGLE" />
          <span className="text-base font-extrabold tracking-tight text-[var(--app-text)] sm:text-lg">BOOGLE</span>
        </Link>
        <div className="flex items-center gap-2 text-xs sm:gap-4 sm:text-sm">
          <ActionHint label="See BOOGLE features" className="hidden md:inline">
            <Link href="/#features" className="transition-colors hover:text-blue-500">Features</Link>
          </ActionHint>
          <ActionHint label="Watch the BOOGLE product tour" className="inline-flex">
            <Link href="/demo" className="transition-colors hover:text-blue-500">Product tour</Link>
          </ActionHint>
          <ActionHint label="Read the step-by-step guide" className="hidden md:inline">
            <Link href="/guide" className="transition-colors hover:text-blue-500">Guide</Link>
          </ActionHint>
          <ActionHint label="Learn more about BOOGLE" className="hidden md:inline">
            <Link href="/about" className="transition-colors hover:text-blue-500">About</Link>
          </ActionHint>
          <ThemeToggle />
          <ActionHint label="Sign in to your account" className="inline-flex">
            <Link
              href="/login"
              className="rounded-lg border border-[var(--app-border)] px-2.5 py-2 font-medium transition-colors hover:border-blue-500/40 hover:bg-blue-600/10 sm:px-3"
            >
              Sign in
            </Link>
          </ActionHint>
          <ActionHint label="Create a new account — get started" className="inline-flex">
            <Link
              href="/signup"
              className="rounded-lg bg-blue-600 px-2.5 py-2 font-semibold text-white transition-colors hover:bg-blue-500 sm:px-3"
            >
              Get started
            </Link>
          </ActionHint>
        </div>
      </div>
    </header>
  );
}
