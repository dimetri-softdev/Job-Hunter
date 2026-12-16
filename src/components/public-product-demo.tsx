"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight, Check, CheckCircle2, ClipboardList, FileText,
  GraduationCap, Search, Sparkles, Target, TrendingUp,
} from "lucide-react";

const stages = [
  {
    number: "01",
    label: "Set your direction",
    title: "Start with your goals—not a blank page.",
    description: "Bring your experience, skills and career interests together. You choose what to add and can update your profile whenever your direction changes.",
    outcome: "A clearer picture of what you want to work towards.",
    icon: Target,
    previewTitle: "Career profile",
    previewSubtitle: "A starting point you control",
    fields: [
      ["Career direction", "Junior .NET Developer"],
      ["Current focus", "C# · ASP.NET Core · SQL"],
      ["Learning goal", "Build and ship a portfolio API"],
    ],
    footer: "Profile details are yours to review and edit.",
  },
  {
    number: "02",
    label: "Explore job fit",
    title: "Understand the role before you apply.",
    description: "Compare a resume with a job description. Review relevant experience, possible gaps and details worth checking before deciding whether the opportunity is right for you.",
    outcome: "Useful questions and evidence—not a hiring prediction.",
    icon: Search,
    previewTitle: "Job-fit review",
    previewSubtitle: "Junior Software Developer · Example role",
    fields: [
      ["Relevant evidence", "C# projects · SQL · Git"],
      ["Possible gap", "Automated testing experience"],
      ["Worth checking", "Team's .NET version and testing tools"],
    ],
    footer: "Illustrative feedback only. You verify every detail.",
  },
  {
    number: "03",
    label: "Build your skills",
    title: "Turn a gap into a practical next step.",
    description: "Create a learning roadmap with projects and manageable tasks. Track what you complete and build tangible evidence of your skills as you go.",
    outcome: "A practical plan you can work through at your own pace.",
    icon: GraduationCap,
    previewTitle: "Learning roadmap",
    previewSubtitle: "Build confidence with automated testing",
    fields: [
      ["Step 1", "Learn unit testing fundamentals"],
      ["Step 2", "Write tests for an API service"],
      ["Step 3", "Document and publish the project"],
    ],
    footer: "Your progress reflects work you record.",
  },
  {
    number: "04",
    label: "Stay organised",
    title: "Keep applications and follow-ups in view.",
    description: "Save opportunities, update application stages and record your next action. Prepare editable drafts and practise interviews while staying in control of every decision.",
    outcome: "One workspace for your job search and next moves.",
    icon: ClipboardList,
    previewTitle: "Application tracker",
    previewSubtitle: "Your opportunities, at a glance",
    fields: [
      ["Northstar Tech", "Junior .NET Developer · Interview"],
      ["Cape Digital", "Graduate Developer · Applied"],
      ["Next action", "Prepare examples for technical interview"],
    ],
    footer: "You review, edit and submit every application yourself.",
  },
];

export function PublicProductDemo() {
  const [active, setActive] = useState(0);
  const stage = stages[active];
  const StageIcon = stage.icon;

  return (
    <main className="min-h-screen">
      <section className="relative isolate overflow-hidden bg-[#07142D] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-32 -top-40 size-[34rem] rounded-full bg-blue-600/25 blur-[120px]" />
          <div className="absolute -bottom-48 -left-24 size-[30rem] rounded-full bg-sky-400/15 blur-[110px]" />
          <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "linear-gradient(rgba(125,211,252,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,.18) 1px, transparent 1px)", backgroundSize: "52px 52px" }} />
        </div>
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20 lg:px-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/[0.09] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.19em] text-sky-200">
              <Sparkles className="size-3.5" /> A closer look at BOOGLE
            </span>
            <h1 className="mt-7 text-4xl font-black leading-tight tracking-[-.05em] sm:text-6xl">
              From career goals to your <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-200 bg-clip-text text-transparent">next move.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-blue-100/75 sm:text-lg">
              Take a quick guided tour of how BOOGLE helps you understand opportunities, build skills and keep your job search moving.
            </p>
            <p className="mt-4 text-xs text-sky-200/75">Explore the four steps below. This is an illustrative walkthrough using fictional sample data, not a live account.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-10 sm:py-16 lg:px-16">
        <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-sky-500">The BOOGLE journey</p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--app-text)] sm:text-3xl">One step connects to the next.</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--app-muted)]">Choose a step to see what it helps you do and what a workspace could look like.</p>
            <div className="mt-7 space-y-2" role="tablist" aria-label="BOOGLE product tour steps">
              {stages.map((item, index) => {
                const Icon = item.icon;
                const selected = active === index;
                return (
                  <button
                    key={item.number}
                    type="button"
                    role="tab"
                    id={`tour-tab-${index}`}
                    aria-selected={selected}
                    aria-controls="tour-panel"
                    onClick={() => setActive(index)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition ${selected ? "border-sky-400/50 bg-sky-500/10 shadow-lg shadow-sky-950/5" : "border-[var(--app-border)] bg-[var(--app-surface)] hover:border-sky-400/30"}`}
                  >
                    <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${selected ? "bg-blue-600 text-white" : "bg-[var(--app-surface-raised)] text-[var(--app-muted)]"}`}>
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-bold uppercase tracking-[.13em] text-[var(--app-muted)]">Step {item.number}</span>
                      <span className={`mt-1 block text-sm font-bold ${selected ? "text-[var(--app-text)]" : "text-[var(--app-muted)]"}`}>{item.label}</span>
                    </span>
                    {selected && <CheckCircle2 className="size-4 shrink-0 text-sky-500" />}
                  </button>
                );
              })}
            </div>
            <Link href="/signup" className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-blue-500 sm:w-auto">
              Start your BOOGLE journey <ArrowRight className="size-4" />
            </Link>
          </div>

          <div id="tour-panel" role="tabpanel" aria-labelledby={`tour-tab-${active}`} className="min-w-0">
            <div className="rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4 shadow-xl shadow-slate-950/5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.12em] text-sky-600">
                  <StageIcon className="size-3.5" /> {stage.label}
                </span>
                <span className="text-xs font-semibold tabular-nums text-[var(--app-muted)]">{stage.number} / 04</span>
              </div>
              <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-[var(--app-text)]">{stage.title}</h3>
              <p className="mt-3 text-sm leading-6 text-[var(--app-muted)]">{stage.description}</p>

              <div className="mt-7 overflow-hidden rounded-2xl border border-[#303342] bg-[#0b0c12] shadow-2xl shadow-black/20">
                <div className="flex items-center gap-2 border-b border-[#252836] bg-[#101119] px-4 py-3">
                  <span className="size-2 rounded-full bg-rose-400/70" />
                  <span className="size-2 rounded-full bg-amber-300/70" />
                  <span className="size-2 rounded-full bg-emerald-300/70" />
                  <span className="ml-2 truncate text-[10px] text-slate-400">BOOGLE workspace · Sample preview</span>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{stage.previewTitle}</p>
                      <p className="mt-1 text-[10px] text-slate-400">{stage.previewSubtitle}</p>
                    </div>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-sky-300/20 bg-sky-400/10 text-sky-300">
                      <StageIcon className="size-4" />
                    </span>
                  </div>
                  <div className="mt-5 space-y-2.5">
                    {stage.fields.map(([label, value], index) => (
                      <div key={label} className="flex items-start gap-3 rounded-xl border border-[#252836] bg-[#12141d] p-3">
                        <span className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg text-[9px] font-bold ${index === 0 ? "bg-sky-400/15 text-sky-300" : "bg-white/[0.06] text-slate-400"}`}>{index + 1}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[10px] font-semibold text-slate-300">{label}</span>
                          <span className="mt-1 block text-xs leading-5 text-slate-400">{value}</span>
                        </span>
                        {index === 0 && <Check className="mt-1 size-3.5 shrink-0 text-emerald-300" />}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl border border-sky-300/15 bg-sky-300/[0.06] px-3.5 py-3">
                    <p className="text-[9px] font-bold uppercase tracking-[.13em] text-sky-300">The outcome</p>
                    <p className="mt-1.5 text-xs leading-5 text-slate-200">{stage.outcome}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[10px] leading-5 text-[var(--app-muted)]">{stage.footer}</p>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => setActive((active + stages.length - 1) % stages.length)} className="rounded-lg border border-[var(--app-border)] px-3 py-2 text-xs font-semibold text-[var(--app-text)] transition hover:border-sky-400/50">Back</button>
                  <button type="button" onClick={() => setActive((active + 1) % stages.length)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-500">{active === stages.length - 1 ? "Start again" : "Next step"} <ArrowRight className="size-3.5" /></button>
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4">
              <TrendingUp className="mt-0.5 size-4 shrink-0 text-sky-500" />
              <p className="text-xs leading-5 text-[var(--app-muted)]">BOOGLE helps you organise and prepare. AI suggestions are prompts to review—not guarantees. You stay in control of your information and every application.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
