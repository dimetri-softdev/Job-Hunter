import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Award,
  Bot,
  BriefcaseBusiness,
  Check,
  Compass,
  FileSearch,
  FileText,
  ListChecks,
  MessageSquareText,
  PanelsTopLeft,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site-footer";
import { PublicSiteHeader } from "@/components/public-site-header";
import { AssistantLauncher } from "@/components/assistant/assistant-launcher";
import { AdsenseSlot } from "@/components/adsense-slot";

export const metadata = {
  title: "Find your fit, build proof, and move forward",
  description:
    "Review how your experience fits a role, turn skill gaps into practical projects, and prepare applications and interviews in one focused workspace.",
  alternates: {
    canonical: "/",
  },
};

const features = [
  {
    icon: UserRound,
    title: "Start with your direction",
    description:
      "Build a career profile at your own pace, get role suggestions, and follow a first-steps checklist tailored to what you have already done.",
    tone: "text-blue-300",
    border: "border-blue-400/30",
  },
  {
    icon: Target,
    title: "Understand the match",
    description:
      "Compare your experience with a job description and review relevant evidence, gaps, and questions to check.",
    tone: "text-violet-300",
    border: "border-violet-400/30",
  },
  {
    icon: BriefcaseBusiness,
    title: "Keep applications moving",
    description:
      "Track roles, follow-ups, and fit assessments. Prepare a cover-letter draft and role summary to review and copy; you submit applications yourself.",
    tone: "text-sky-300",
    border: "border-sky-400/30",
  },
  {
    icon: Compass,
    title: "Turn gaps into a plan",
    description:
      "Create learning roadmaps and focused proof sprints, then save project notes or links as evidence of what you build.",
    tone: "text-amber-200",
    border: "border-amber-300/30",
  },
  {
    icon: MessageSquareText,
    title: "Practice for the conversation",
    description:
      "Prepare role-specific interview prompts from a saved job, then opt in to get AI feedback on answers you choose to share.",
    tone: "text-cyan-300",
    border: "border-cyan-400/30",
  },
  {
    icon: FileText,
    title: "Build resume updates from real work",
    description:
      "Turn completed roadmap projects into editable resume suggestions. Review every draft and export it when it feels right.",
    tone: "text-rose-300",
    border: "border-rose-400/30",
  },
  {
    icon: Bot,
    title: "Get a thought partner",
    description:
      "Ask the in-app assistant about your job search and explore practical next steps. Its suggestions are yours to evaluate.",
    tone: "text-indigo-300",
    border: "border-indigo-400/30",
  },
  {
    icon: Award,
    title: "See your career momentum",
    description:
      "Recognize meaningful progress through milestones for preparation and learning—not streaks or application quotas.",
    tone: "text-emerald-300",
    border: "border-emerald-400/30",
  },
  {
    icon: PanelsTopLeft,
    title: "Make the dashboard yours",
    description:
      "Show or hide dashboard sections individually or all at once, and keep your preferred layout on this device.",
    tone: "text-fuchsia-300",
    border: "border-fuchsia-400/30",
  },
];

const steps = [
  {
    number: "01",
    title: "Take your first steps",
    body: "Build your career profile, save a role, make a learning plan, and complete a task—at your own pace.",
  },
  {
    number: "02",
    title: "Review each opportunity",
    body: "Assess fit, prepare application drafts to review, and keep your next steps organized.",
  },
  {
    number: "03",
    title: "Make progress your way",
    body: "Build evidence, track career milestones, and show only the dashboard sections you want.",
  },
];

export default function HomePage() {
  return (
    <div className="app-shell min-h-screen">
      <PublicSiteHeader />
      <main className="overflow-hidden">
        <section className="relative isolate border-b border-[var(--app-border)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[34rem] rounded-full bg-blue-600/10 blur-3xl"
          />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 sm:px-10 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-16 lg:py-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.06] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-200">
                <Sparkles className="size-3.5" aria-hidden="true" />
                A clearer job search starts here
              </p>
              <h1 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.12] tracking-tight text-[var(--app-text)] sm:text-5xl lg:text-6xl">
                Find your fit. Build proof.{" "}
                <span className="text-blue-300">Move forward.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-[var(--app-text)] sm:text-lg sm:leading-8">
                Review how your experience fits a role, turn skill gaps into
                practical projects, and prepare applications and interviews—all
                while you stay in control.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                >
                  Get started <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/guide"
                  className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/15 px-5 text-sm font-medium text-slate-200 transition hover:border-white/30 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                >
                  See how it works
                  <ArrowDown className="size-4" aria-hidden="true" />
                </Link>
                <AssistantLauncher
                  label="Ask the assistant"
                  prompt="What can JobHunter help me with?"
                  className="h-12"
                />
              </div>
              <p className="mt-5 flex items-center gap-2 text-xs text-[var(--app-muted)]">
                <ShieldCheck className="size-4 shrink-0 text-emerald-300" aria-hidden="true" />
                Some AI features ask before using saved information. You choose
                what to share and stay in control of every decision.
              </p>
            </div>

            <div
              aria-label="Illustrative preview of the JobHunter workspace"
              className="relative mx-auto w-full max-w-xl"
            >
              <div className="absolute -inset-4 rounded-[2rem] bg-blue-500/[0.06] blur-2xl" />
              <div className="relative rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-4 shadow-2xl shadow-black/40 sm:p-6">
                <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-4">
                  <div>
                    <p className="text-xs font-medium text-[var(--app-muted)]">
                      YOUR SEARCH WORKSPACE
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--app-text)]">
                      One thoughtful step at a time
                    </p>
                  </div>
                  <span className="flex size-9 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300">
                    <Sparkles className="size-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-blue-400/15 bg-blue-500/[0.05] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-200">
                        <FileSearch className="size-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[var(--app-text)]">
                          Job-fit review
                        </p>
                        <p className="mt-1 text-xs text-[var(--app-muted)]">
                          Product Designer · Example role
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-amber-300/20 bg-amber-300/[0.08] px-2.5 py-1 text-[10px] font-medium text-amber-200">
                      Possible match
                    </span>
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                        Relevant evidence
                      </p>
                      <p className="mt-1.5 text-xs leading-5 text-[var(--app-text)]">
                        Skills and experience to highlight
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-200">
                        Questions to check
                      </p>
                      <p className="mt-1.5 text-xs leading-5 text-[var(--app-text)]">
                        Gaps and details to confirm
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4">
                    <div className="flex items-center gap-2 text-[var(--app-text)]">
                      <ListChecks className="size-4 text-sky-300" aria-hidden="true" />
                      <span className="text-xs font-medium">Next step</span>
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[var(--app-text)]">
                      Build evidence
                    </p>
                    <div className="mt-3 flex items-center gap-2 text-[11px] text-[var(--app-muted)]">
                      <span className="flex size-4 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
                        <Check className="size-2.5" aria-hidden="true" />
                      </span>
                      A project linked to a skill gap
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4">
                    <div className="flex items-center gap-2 text-[var(--app-text)]">
                      <BriefcaseBusiness className="size-4 text-amber-200" aria-hidden="true" />
                      <span className="text-xs font-medium">Application tracker</span>
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[var(--app-text)]">
                      Keep follow-ups visible
                    </p>
                    <p className="mt-2 text-[11px] leading-5 text-[var(--app-muted)]">
                      Roles, stages, and next actions together
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-center text-[10px] text-[var(--app-muted)]">
                  Illustrative preview · example content
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="features"
          className="scroll-mt-8 mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-16"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
              Your search, in one place
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--app-text)] sm:text-3xl">
              From first look to next step.
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--app-muted)] sm:text-base">
              Practical tools to help you evaluate opportunities, stay organized,
              and make progress at your own pace.
            </p>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className={`rounded-xl border border-[var(--app-border)] border-t-2 ${feature.border} bg-[var(--app-surface)] p-5 transition-colors hover:bg-[var(--app-surface-raised)]`}
                >
                  <Icon className={`size-5 ${feature.tone}`} aria-hidden="true" />
                  <h3 className="mt-5 text-sm font-semibold text-[var(--app-text)]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[var(--app-muted)]">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="border-y border-[var(--app-border)] bg-[var(--app-surface)]">
          <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-16">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
                  A simple rhythm
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--app-text)] sm:text-3xl">
                  Make progress you can see.
                </h2>
              </div>
              <Link
                href="/guide"
                className="inline-flex items-center gap-2 text-sm font-medium text-blue-300 transition hover:text-blue-200"
              >
                Read the guide <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--app-muted)]">
              Looking for a practical starting point? Use our free{" "}
              <Link
                href="/resources/job-search-planner"
                className="font-medium text-blue-300 underline decoration-blue-300/40 underline-offset-4 hover:text-blue-200"
              >
                job search planner and downloadable application tracker
              </Link>
              —no account required.
            </p>
            <ol className="mt-9 grid gap-8 md:grid-cols-3 md:gap-6">
              {steps.map((step) => (
                <li
                  key={step.number}
                  className="border-t border-[var(--app-border)] pt-4"
                >
                  <span className="font-mono text-xs text-blue-300">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-sm font-semibold text-[var(--app-text)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[var(--app-muted)]">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-14 sm:px-10 lg:px-16">
          <div className="flex flex-col gap-5 rounded-2xl border border-blue-400/15 bg-blue-500/[0.05] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-blue-300" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-[var(--app-text)]">
                  You stay in control
                </h2>
                <p className="mt-2 max-w-2xl text-xs leading-5 text-[var(--app-muted)]">
                  Some AI features ask for consent before processing saved
                  information. Review every suggestion; JobHunter does not
                  apply to jobs on your behalf.
                </p>
                <p className="mt-3 text-[11px] font-medium text-[var(--app-muted)]">
                  Created by Dimetri SoftDev
                </p>
              </div>
            </div>
            <Link
              href="/about"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-blue-300 transition hover:text-blue-200"
            >
              About JobHunter <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <AdsenseSlot placement="public" />
      <PublicSiteFooter />
    </div>
  );
}
