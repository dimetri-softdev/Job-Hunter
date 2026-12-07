"use client";

import { useMemo, useState } from "react";
import { Scale } from "lucide-react";

const CRITERIA = [
  { key: "compensation", label: "Total compensation" },
  { key: "benefits", label: "Benefits and leave" },
  { key: "flexibility", label: "Schedule and flexibility" },
  { key: "roleFit", label: "Role and day-to-day fit" },
  { key: "manager", label: "Manager and team" },
  { key: "growth", label: "Learning and growth" },
  { key: "stability", label: "Stability and mission" },
] as const;

type CriterionKey = (typeof CRITERIA)[number]["key"];
type Ratings = Record<CriterionKey, number | null>;

const EMPTY_RATINGS: Ratings = {
  compensation: null,
  benefits: null,
  flexibility: null,
  roleFit: null,
  manager: null,
  growth: null,
  stability: null,
};

function calculateComparison(
  first: Ratings,
  second: Ratings,
  weights: Ratings,
) {
  const comparable = CRITERIA.filter(
    ({ key }) => first[key] !== null && second[key] !== null,
  );
  const totalWeight = comparable.reduce(
    (total, { key }) => total + (weights[key] ?? 1),
    0,
  );

  if (!totalWeight) return null;

  const score = (ratings: Ratings) =>
    comparable.reduce(
      (total, { key }) =>
        total + (ratings[key] ?? 0) * (weights[key] ?? 1),
      0,
    ) / totalWeight;

  return {
    first: score(first),
    second: score(second),
    comparedCriteria: comparable.length,
    advantages: comparable
      .filter(({ key }) => first[key] !== second[key])
      .map(({ key, label }) => ({
        key,
        label,
        difference: (first[key] ?? 0) - (second[key] ?? 0),
      })),
  };
}

function RatingSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <label className="block min-w-32">
      <span className="sr-only">{label}</span>
      <select
        value={value ?? ""}
        onChange={(event) =>
          onChange(event.target.value ? Number(event.target.value) : null)
        }
        className="min-h-10 w-full rounded-lg border border-[#303342] bg-[var(--app-surface-raised)] px-3 text-sm text-[var(--app-text)] outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
      >
        <option value="">Not rated</option>
        {[1, 2, 3, 4, 5].map((rating) => (
          <option key={rating} value={rating}>
            {rating} —{" "}
            {rating === 1
              ? "Poor"
              : rating === 2
                ? "Below expectations"
                : rating === 3
                  ? "Meets expectations"
                  : rating === 4
                    ? "Good"
                    : "Excellent"}
          </option>
        ))}
      </select>
    </label>
  );
}

export function JobOfferComparisonTool() {
  const [firstName, setFirstName] = useState("Option A");
  const [secondName, setSecondName] = useState("Option B");
  const [firstRatings, setFirstRatings] = useState<Ratings>(EMPTY_RATINGS);
  const [secondRatings, setSecondRatings] = useState<Ratings>(EMPTY_RATINGS);
  const [weights, setWeights] = useState<Ratings>({
    compensation: 1,
    benefits: 1,
    flexibility: 1,
    roleFit: 1,
    manager: 1,
    growth: 1,
    stability: 1,
  });

  const comparison = useMemo(
    () => calculateComparison(firstRatings, secondRatings, weights),
    [firstRatings, secondRatings, weights],
  );

  return (
    <section
      aria-labelledby="comparison-tool-heading"
      className="rounded-2xl border border-blue-400/20 bg-[var(--app-surface)] p-5 sm:p-7"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-200">
          <Scale className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="comparison-tool-heading"
            className="text-xl font-semibold text-white"
          >
            Compare two job offers against your priorities
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--app-muted)]">
            Rate each offer from 1 to 5, then choose which factors matter most.
            Your entries stay in this browser session and are not saved or sent
            to JobHunter.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[var(--app-text)]">
            First offer label
          </span>
          <input
            value={firstName}
            maxLength={60}
            onChange={(event) => setFirstName(event.target.value)}
            className="min-h-10 w-full rounded-lg border border-[#303342] bg-[var(--app-surface-raised)] px-3 text-sm text-white outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[var(--app-text)]">
            Second offer label
          </span>
          <input
            value={secondName}
            maxLength={60}
            onChange={(event) => setSecondName(event.target.value)}
            className="min-h-10 w-full rounded-lg border border-[#303342] bg-[var(--app-surface-raised)] px-3 text-sm text-white outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
          />
        </label>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead className="bg-[#151722] text-xs uppercase tracking-wide text-[var(--app-muted)]">
            <tr>
              <th scope="col" className="p-3 font-medium">
                Factor
              </th>
              <th scope="col" className="p-3 font-medium">
                Importance
              </th>
              <th scope="col" className="p-3 font-medium">
                {firstName.trim() || "First offer"}
              </th>
              <th scope="col" className="p-3 font-medium">
                {secondName.trim() || "Second offer"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.08] bg-[#0d0f16]">
            {CRITERIA.map(({ key, label }) => (
              <tr key={key}>
                <th scope="row" className="p-3 font-medium text-[var(--app-text)]">
                  {label}
                </th>
                <td className="p-3">
                  <label className="flex items-center gap-2 text-xs text-[var(--app-muted)]">
                    <span className="sr-only">{label} importance</span>
                    <select
                      value={weights[key] ?? 1}
                      onChange={(event) =>
                        setWeights((current) => ({
                          ...current,
                          [key]: Number(event.target.value),
                        }))
                      }
                      className="min-h-10 rounded-lg border border-[#303342] bg-[var(--app-surface-raised)] px-2 text-sm text-[var(--app-text)] outline-none focus:border-blue-400"
                    >
                      <option value={1}>1</option>
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                    </select>
                    <span>of 3</span>
                  </label>
                </td>
                <td className="p-3">
                  <RatingSelect
                    label={`${firstName || "First offer"}: ${label}`}
                    value={firstRatings[key]}
                    onChange={(value) =>
                      setFirstRatings((current) => ({
                        ...current,
                        [key]: value,
                      }))
                    }
                  />
                </td>
                <td className="p-3">
                  <RatingSelect
                    label={`${secondName || "Second offer"}: ${label}`}
                    value={secondRatings[key]}
                    onChange={(value) =>
                      setSecondRatings((current) => ({
                        ...current,
                        [key]: value,
                      }))
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs leading-5 text-[var(--app-muted)]">
        Scores are a structured reflection aid, not a recommendation. Only
        factors rated for both offers are included, so each score uses the same
        criteria and importance weights. Verify compensation, benefits, and
        other offer details with the employer.
      </p>

      <div
        aria-live="polite"
        className="mt-5 rounded-xl border border-white/10 bg-[var(--app-surface-raised)] p-4 sm:p-5"
      >
        {!comparison ? (
          <p className="text-sm leading-6 text-[var(--app-muted)]">
            Rate at least one factor for both offers to see a like-for-like
            comparison.
          </p>
        ) : (
          <>
            <h3 className="text-sm font-semibold text-white">
              Weighted reflection score
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <p className="rounded-lg border border-white/[0.08] bg-[var(--app-surface)] p-3 text-sm text-[var(--app-text)]">
                {firstName.trim() || "First offer"}:{" "}
                <strong className="text-white">
                  {comparison.first.toFixed(2)} / 5
                </strong>
              </p>
              <p className="rounded-lg border border-white/[0.08] bg-[var(--app-surface)] p-3 text-sm text-[var(--app-text)]">
                {secondName.trim() || "Second offer"}:{" "}
                <strong className="text-white">
                  {comparison.second.toFixed(2)} / 5
                </strong>
              </p>
            </div>
            <p className="mt-3 text-xs text-[var(--app-muted)]">
              Based on {comparison.comparedCriteria} factor
              {comparison.comparedCriteria === 1 ? "" : "s"} rated for both
              offers. A higher score does not automatically make an offer
              right for you.
            </p>
            {comparison.advantages.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {comparison.advantages.map((advantage) => (
                  <li
                    key={advantage.key}
                    className="text-xs leading-5 text-[var(--app-muted)]"
                  >
                    {advantage.label}:{" "}
                    {advantage.difference > 0
                      ? `${firstName.trim() || "First offer"} scores higher`
                      : `${secondName.trim() || "Second offer"} scores higher`}
                    .
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  );
}
