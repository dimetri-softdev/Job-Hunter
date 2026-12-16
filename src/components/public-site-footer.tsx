import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export function PublicSiteFooter() {
  return (
    <footer className="app-header border-t">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 sm:px-10 md:flex-row md:items-center md:justify-between lg:px-16">
        <div>
          <Link
            href="/"
            aria-label="BOOGLE home"
            className="inline-flex items-center"
          >
            <BrandLogo className="h-14 w-[252px]" alt="BOOGLE" />
          </Link>
          <p className="mt-2 max-w-sm text-xs leading-5 text-[var(--app-muted)]">
            Build Opportunities. Organise. Grow. Learn. Evolve.
            Your future, in motion.
          </p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
          <Link
            href="/demo"
            className="text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
          >
            Product tour
          </Link>
          <Link
            href="/guide"
            className="text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
          >
            Step-by-step guide
          </Link>
          <Link
            href="/resources/job-search-planner"
            className="text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
          >
            Free job search planner
          </Link>
          <Link
            href="/resources/compare-job-offers"
            className="text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
          >
            Compare job offers
          </Link>
          <Link
            href="/about"
            className="text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
          >
            Contact us
          </Link>
          <Link
            href="/terms"
            className="text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
          >
            Terms
          </Link>
          <Link
            href="/privacy"
            className="text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
          >
            Privacy
          </Link>
          <Link
            href="/refunds"
            className="text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
          >
            Refunds & cancellation
          </Link>
          <Link
            href="/login"
            className="text-[var(--app-muted)] transition-colors hover:text-[var(--app-text)]"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="text-blue-300 transition-colors hover:text-blue-200"
          >
            Create an account
          </Link>
        </nav>
      </div>
    </footer>
  );
}
