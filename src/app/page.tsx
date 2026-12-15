import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Award, Bot, BriefcaseBusiness, Check,
  Compass, FileText, MessageSquareText, ShieldCheck,
  Sparkles, Target, UserRound, Waves,
} from "lucide-react";
import { PublicSiteFooter } from "@/components/public-site-footer";
import { PublicSiteHeader } from "@/components/public-site-header";
import { AssistantLauncher } from "@/components/assistant/assistant-launcher";
import { AdsenseSlot } from "@/components/adsense-slot";
import Image from "next/image";

export const metadata = {
  title: "Your future, in motion.",
  description: "Build opportunities, organise your job search, grow your skills, learn with purpose and evolve your career with BOOGLE.",
  alternates: { canonical: "/" },
};

const features = [
  { icon: UserRound, title: "Build your career profile", description: "Bring your experience, skills and career direction into one place, then get suggestions for practical first steps.", tone: "text-sky-500" },
  { icon: Target, title: "Understand your job fit", description: "Compare your experience with a job description and review relevant evidence, skill gaps and questions to check.", tone: "text-blue-500" },
  { icon: BriefcaseBusiness, title: "Organise applications", description: "Track opportunities, application stages and follow-ups. Prepare drafts and role summaries for you to review.", tone: "text-cyan-500" },
  { icon: Compass, title: "Grow with a roadmap", description: "Turn skill gaps into focused learning roadmaps, practical tasks and projects that build evidence.", tone: "text-indigo-500" },
  { icon: MessageSquareText, title: "Learn to interview with confidence", description: "Practise role-specific interview questions and choose when to get AI feedback on your answers.", tone: "text-blue-600" },
  { icon: FileText, title: "Evolve your resume", description: "Turn completed projects and real experience into editable resume suggestions you can review and export.", tone: "text-sky-600" },
  { icon: Bot, title: "Get an AI thought partner", description: "Explore your next steps with the in-app assistant. Its suggestions are yours to evaluate.", tone: "text-indigo-500" },
  { icon: Award, title: "See your momentum", description: "Recognise meaningful milestones in your preparation, learning and career progress.", tone: "text-cyan-600" },
];

const steps = [
  { number: "01", title: "Discover your direction", text: "Set up your career profile and explore opportunities that match your goals." },
  { number: "02", title: "Build your next move", text: "Review job fit, close skill gaps, prepare applications and practise interviews." },
  { number: "03", title: "Grow with every step", text: "Track your progress, build proof of your skills and keep moving forward." },
];

export default function HomePage() {
  return (
    <div className="app-shell min-h-screen overflow-hidden">
      <PublicSiteHeader />
      <main>
        <section className="relative isolate border-b border-[var(--app-border)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute -right-40 -top-40 size-[34rem] rounded-full bg-blue-600/15 blur-[110px]" />
            <div className="absolute -left-48 bottom-0 size-[28rem] rounded-full bg-sky-400/[0.08] blur-[100px]" />
            <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "radial-gradient(#38bdf8 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
          </div>
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 sm:px-10 sm:py-20 lg:grid-cols-[1.02fr_.98fr] lg:gap-4 lg:px-16 lg:py-24">
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/[0.08] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[.16em] text-sky-500">
                <Waves className="size-3.5" /> A smarter way to move your career forward
              </div>
              <h1 className="mt-7 max-w-2xl text-[2.7rem] font-extrabold leading-[1.04] tracking-[-.055em] text-[var(--app-text)] sm:text-6xl lg:text-[4.35rem]">
                Turn your next career move into a <span className="bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">clear plan.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-[var(--app-muted)] sm:text-lg sm:leading-8">
                Bring your job search, skills development and interview preparation together. BOOGLE helps you understand your next step, make a plan and keep moving—with you in control.
              </p>
              <p className="mt-4 text-sm font-semibold tracking-wide text-sky-500">Build Opportunities. Organise. Grow. Learn. Evolve.</p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold text-[var(--app-muted)]"><span className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface)]/70 px-3 py-1.5">Discover opportunities</span><span className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface)]/70 px-3 py-1.5">Prepare with purpose</span><span className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface)]/70 px-3 py-1.5">Show your progress</span></div>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/signup" className="inline-flex h-12 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:-translate-y-0.5 hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400">
                  Start your journey <ArrowRight className="size-4" />
                </Link>
                <Link href="/guide" className="inline-flex h-12 items-center gap-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)]/70 px-5 text-sm font-semibold text-[var(--app-text)] transition hover:border-blue-400/50 hover:bg-blue-500/[0.06]">
                  Explore BOOGLE <ArrowUpRight className="size-4" />
                </Link>
                <AssistantLauncher label="Ask BOOGLE AI" prompt="What can BOOGLE help me with?" className="h-12" />
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--app-muted)]">
                <span className="inline-flex items-center gap-2"><Check className="size-4 text-sky-500" /> Your journey, your pace</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-sky-500" /> You stay in control</span>
              </div>
            </div>

            <div className="relative mx-auto flex w-full max-w-[570px] items-center justify-center py-4">
              <div className="absolute inset-8 rounded-full bg-blue-500/15 blur-[70px]" />
              <div className="absolute left-[12%] top-[15%] size-24 rounded-full border border-sky-300/20 bg-sky-300/[0.04] blur-[1px]" />
              <div className="absolute bottom-[12%] right-[8%] size-32 rounded-full border border-blue-400/20 bg-blue-400/[0.05]" />
              <Image src="/boogle-fish-mascot.svg" alt="BOOGLE's friendly blue fish mascot swimming forward" width={520} height={390} priority className="relative z-10 w-full drop-shadow-[0_22px_55px_rgba(0,112,255,0.22)]" />
              <div className="absolute bottom-2 left-2 z-20 rounded-2xl border border-sky-400/20 bg-[var(--app-surface)]/90 px-4 py-3 shadow-xl backdrop-blur sm:bottom-5 sm:left-0">
                <p className="text-[10px] font-bold uppercase tracking-[.16em] text-sky-500">BOOGLE mindset</p>
                <p className="mt-1 text-sm font-bold text-[var(--app-text)]">Keep moving forward.</p>
              </div>
              <div className="absolute right-0 top-5 z-20 rounded-2xl border border-blue-400/20 bg-[var(--app-surface)]/90 px-4 py-3 shadow-xl backdrop-blur sm:right-2">
                <div className="flex items-center gap-2"><Sparkles className="size-4 text-sky-500" /><span className="text-xs font-semibold text-[var(--app-text)]">Your future, in motion.</span></div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl scroll-mt-8 px-5 py-16 sm:px-10 sm:py-20 lg:px-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-sky-500">Everything works together</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--app-text)] sm:text-4xl">One space. More possibilities.</h2>
            <p className="mt-4 text-sm leading-6 text-[var(--app-muted)] sm:text-base">From discovering opportunities to proving what you can do, BOOGLE helps you bring every part of your career journey together.</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return <article key={feature.title} className="group rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-5 transition duration-200 hover:-translate-y-1 hover:border-sky-400/40 hover:shadow-xl hover:shadow-blue-950/10">
                <div className="flex size-11 items-center justify-center rounded-xl border border-sky-400/15 bg-sky-400/[0.07]"><Icon className={`size-5 ${feature.tone}`} /></div>
                <p className="mt-5 text-[10px] font-bold tracking-[.15em] text-[var(--app-muted)]">0{index + 1}</p>
                <h3 className="mt-2 text-sm font-bold text-[var(--app-text)]">{feature.title}</h3>
                <p className="mt-2 text-xs leading-5 text-[var(--app-muted)]">{feature.description}</p>
              </article>;
            })}
          </div>
        </section>

        <section className="border-y border-[var(--app-border)] bg-[var(--app-surface)]">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-10 sm:py-20 lg:px-16">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-sky-500">A journey with direction</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--app-text)] sm:text-4xl">Small steps. Real momentum.</h2>
              <p className="mt-4 text-sm leading-6 text-[var(--app-muted)]">A clear path to help turn your ambition into action.</p>
            </div>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {steps.map((step) => <li key={step.number} className="relative rounded-2xl border border-[var(--app-border)] bg-[var(--app-bg)] p-6">
                <span className="font-mono text-sm font-bold text-sky-500">{step.number}</span>
                <h3 className="mt-4 text-base font-bold text-[var(--app-text)]">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--app-muted)]">{step.text}</p>
              </li>)}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
          <div className="relative overflow-hidden rounded-3xl border border-blue-400/25 bg-gradient-to-br from-[#07142D] via-[#0A2450] to-[#07142D] px-6 py-10 text-center shadow-2xl shadow-blue-950/20 sm:px-12 sm:py-14">
            <div aria-hidden="true" className="absolute -right-16 -top-24 size-72 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-sky-300/30 bg-sky-300/10 text-sky-200"><Sparkles className="size-5" /></div>
              <p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-sky-300">Your future, in motion.</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Ready to make your next move?</h2>
              <p className="mt-4 text-sm leading-6 text-blue-100/80">Start building opportunities, growing your skills and shaping the career you want.</p>
              <Link href="/signup" className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#08234B] transition hover:bg-sky-100">Get started with BOOGLE <ArrowRight className="size-4" /></Link>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-center text-[11px] text-[var(--app-muted)]">
            <ShieldCheck className="size-4 text-sky-500" /> Some AI features ask before using saved information. You review every suggestion and make every final decision.
          </div>
        </section>
      </main>
      <AdsenseSlot placement="public" />
      <PublicSiteFooter />
    </div>
  );
}
