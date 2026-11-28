import { PublicSiteFooter } from "@/components/public-site-footer";
import { PublicSiteHeader } from "@/components/public-site-header";
import { JobOfferComparisonTool } from "@/components/job-offer-comparison-tool";

export const metadata = {
  title: "Free Job Offer Comparison Tool",
  description:
    "Compare two job offers using your priorities for compensation, benefits, flexibility, role fit, growth, and stability.",
  alternates: {
    canonical: "/resources/compare-job-offers",
  },
};

export default function CompareJobOffersPage() {
  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100">
      <PublicSiteHeader />
      <main>
        <section className="border-b border-white/10 bg-[#12131a]">
          <div className="mx-auto max-w-5xl px-6 py-14 sm:px-10 sm:py-16 lg:px-16">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
              Free career decision tool
            </p>
            <h1 className="mt-4 max-w-4xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
              Compare job offers by what matters to you
            </h1>
            <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
              Salary matters, but it is only one part of a job decision. Compare
              two offers across the factors you care about, set the importance
              of each factor, and use the result to guide questions and
              conversations. This free tool works without an account and keeps
              your entries in the current browser session.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-5xl space-y-10 px-6 py-10 sm:px-10 sm:py-14 lg:px-16">
          <JobOfferComparisonTool />

          <section aria-labelledby="how-to-use-heading">
            <h2
              id="how-to-use-heading"
              className="text-xl font-semibold text-white sm:text-2xl"
            >
              How to use the comparison
            </h2>
            <ol className="mt-5 space-y-4">
              {[
                {
                  title: "Gather comparable details.",
                  body: "Read both written offers. Compare annual base pay, likely variable pay, benefits, leave, work location, schedule expectations, and the responsibilities you would actually own. Ask the employer to clarify anything unclear.",
                },
                {
                  title: "Set your importance before scoring.",
                  body: "Choose an importance weight from 1 to 3 for each factor. A weight of 3 means the factor matters more to you than one weighted 1. Set these based on your current circumstances, not what you think another person would choose.",
                },
                {
                  title: "Rate only what you know.",
                  body: "Give each offer a rating from 1 to 5 based on its written details and conversations. Leave a rating blank if you do not have enough information. A missing detail is a prompt for a question, not a reason to guess.",
                },
                {
                  title: "Use the score to identify questions.",
                  body: "The result is a weighted average over factors rated for both offers. Review the factor-by-factor differences and check whether your assumptions are sound. The score is not a prediction of happiness, performance, or long-term career success.",
                },
              ].map((step, index) => (
                <li
                  key={step.title}
                  className="flex gap-3 rounded-xl border border-white/[0.08] bg-[#101119] p-4"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-blue-400/20 bg-blue-500/10 text-xs font-semibold text-blue-200">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-6 text-slate-400">
                    <strong className="font-semibold text-slate-200">
                      {step.title}
                    </strong>{" "}
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section
            aria-labelledby="questions-heading"
            className="rounded-xl border border-white/10 bg-[#101119] p-5 sm:p-6"
          >
            <h2
              id="questions-heading"
              className="text-lg font-semibold text-white"
            >
              Questions worth asking before you decide
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                "How will success be measured in the first three to six months?",
                "What does a typical week look like for this role?",
                "Which parts of compensation are guaranteed, and when do benefits begin?",
                "How often does the team work in person, and how much notice is given?",
                "What support, feedback, or learning time is available?",
                "What are the next steps and decision deadline?",
              ].map((question) => (
                <li
                  key={question}
                  className="rounded-lg border border-white/[0.08] bg-[#0b0c12] p-3 text-sm leading-6 text-slate-300"
                >
                  {question}
                </li>
              ))}
            </ul>
          </section>

          <p className="border-t border-white/10 pt-6 text-sm leading-6 text-slate-400">
            This tool provides an organizational framework, not financial,
            legal, or career advice. Employment terms and benefits vary by
            employer and location; confirm details in writing and consider
            qualified advice for questions about contracts, taxes, or
            employment law.
          </p>
        </div>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
