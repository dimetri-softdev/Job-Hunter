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
        <section className="relative isolate overflow-hidden border-b border-[var(--app-border)] bg-[#07142D] text-white">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -right-32 -top-40 size-[38rem] rounded-full bg-blue-600/25 blur-[120px]" />
            <div className="absolute -bottom-48 -left-24 size-[32rem] rounded-full bg-sky-400/15 blur-[110px]" />
            <div className="absolute inset-0 opacity-[0.13]" style={{ backgroundImage: "linear-gradient(rgba(125,211,252,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,.18) 1px, transparent 1px)", backgroundSize: "54px 54px" }} />
          </div>
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-10 sm:py-20 lg:grid-cols-[1fr_.95fr] lg:gap-8 lg:px-16 lg:py-24">
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/[0.09] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.19em] text-sky-200">
                <Waves className="size-3.5" /> Your career journey, connected
              </div>
              <h1 className="mt-7 max-w-2xl text-[2.8rem] font-black leading-[1.02] tracking-[-.06em] text-white sm:text-6xl lg:text-[4.5rem]">
                Make your next move <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-200 bg-clip-text text-transparent">count.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-blue-100/75 sm:text-lg sm:leading-8">
                Your job search shouldn&apos;t feel like a maze. Bring opportunities, applications, skill-building and interview preparation into one focused space—with a clear next step at every stage.
              </p>
              <p className="mt-5 text-xs font-bold uppercase leading-6 tracking-[.13em] text-sky-300 sm:text-sm">
                Build Opportunities. Organise. Grow. Learn. Evolve.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/signup" className="inline-flex h-12 items-center gap-2 rounded-xl bg-sky-400 px-5 text-sm font-extrabold text-[#06152F] shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:bg-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Start your journey <ArrowRight className="size-4" />
                </Link>
                <Link href="/demo" className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-5 text-sm font-semibold text-white transition hover:border-sky-300/50 hover:bg-white/[0.1]">
                  Watch product tour <ArrowUpRight className="size-4" />
                </Link>
                <AssistantLauncher label="Ask BOOGLE AI" prompt="What can BOOGLE help me with?" className="h-12 border-white/20 bg-white/[0.06] text-white hover:bg-white/[0.1]" />
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-blue-100/65">
                <span className="inline-flex items-center gap-2"><Check className="size-4 text-sky-300" /> Your journey, your pace</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-sky-300" /> You stay in control</span>
              </div>
            </div>

            <div className="relative mx-auto flex min-h-[340px] w-full max-w-[590px] items-center justify-center sm:min-h-[440px]">
              <div aria-hidden="true" className="absolute left-1/2 top-1/2 size-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-sky-300/10 bg-blue-500/[0.06] shadow-[0_0_100px_rgba(14,165,233,0.15)]" />
              <div aria-hidden="true" className="absolute left-1/2 top-1/2 size-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-sky-200/15" />
              <Image src="/boogle-fish-mascot.svg" alt="BOOGLE's friendly futuristic blue fish mascot" width={520} height={390} priority className="relative z-10 w-[94%] drop-shadow-[0_24px_65px_rgba(0,145,255,0.32)]" />
              <div className="absolute bottom-3 left-0 z-20 max-w-[205px] rounded-2xl border border-sky-300/20 bg-[#0B2145]/90 p-4 shadow-2xl shadow-blue-950/40 backdrop-blur sm:bottom-8 sm:left-1">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-sky-300"><Compass className="size-3.5" /> Find your direction</div>
                <p className="mt-2 text-sm font-bold text-white">One step at a time.</p>
              </div>
              <div className="absolute right-0 top-2 z-20 max-w-[210px] rounded-2xl border border-blue-200/20 bg-[#0B2145]/90 p-4 shadow-2xl shadow-blue-950/40 backdrop-blur sm:right-1 sm:top-8">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-sky-300"><Sparkles className="size-3.5" /> BOOGLE mindset</div>
                <p className="mt-2 text-sm font-bold text-white">Your future, in motion.</p>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 bg-[#061126]/55">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-5 py-5 text-center sm:grid-cols-3 sm:px-10 lg:px-16">
              <div className="text-xs font-semibold text-blue-100/75"><span className="text-sky-300">01</span><span className="mx-2 text-white/25">/</span>Discover opportunities</div>
              <div className="text-xs font-semibold text-blue-100/75"><span className="text-sky-300">02</span><span className="mx-2 text-white/25">/</span>Prepare with purpose</div>
              <div className="text-xs font-semibold text-blue-100/75"><span className="text-sky-300">03</span><span className="mx-2 text-white/25">/</span>Show your progress</div>
            </div>
          </div>
        </section>
        <section id="features" className="mx-auto max-w-7xl scroll-mt-8 px-5 py-20 sm:px-10 sm:py-24 lg:px-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-sky-500">Everything works together</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--app-text)] sm:text-4xl">One space. More possibilities.</h2>
            <p className="mt-4 text-sm leading-6 text-[var(--app-muted)] sm:text-base">From discovering opportunities to proving what you can do, BOOGLE helps you bring every part of your career journey together.</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return <article key={feature.title} className="group relative overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-6 transition duration-200 hover:-translate-y-1 hover:border-sky-400/45 hover:shadow-xl hover:shadow-blue-950/10">
                <div className="flex size-12 items-center justify-center rounded-2xl border border-sky-400/20 bg-gradient-to-br from-sky-400/15 to-blue-500/[0.04]"><Icon className={`size-5 ${feature.tone}`} /></div>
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
