"use client";

import { useMemo, useRef, useState } from "react";
import { Download, Plus, RotateCcw, Trash2 } from "lucide-react";

type EvidenceStatus = "" | "evidence" | "related" | "gap" | "verify";

interface RequirementRow {
  id: number;
  requirement: string;
  evidence: string;
  status: EvidenceStatus;
}

const STATUS_LABELS: Record<Exclude<EvidenceStatus, "">, string> = {
  evidence: "I can show evidence",
  related: "Related experience",
  gap: "I have not demonstrated this yet",
  verify: "I need to verify this",
};

const STATUS_KEYS = ["evidence", "related", "gap", "verify"] as const;

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

function parseEvidenceStatus(value: string): EvidenceStatus {
  return STATUS_KEYS.find((status) => status === value) ?? "";
}

export function RoleEvidenceWorksheet() {
  const [rows, setRows] = useState<RequirementRow[]>([
    { id: 1, requirement: "", evidence: "", status: "" },
  ]);
  const nextRowId = useRef(2);

  const counts = useMemo(
    () =>
      rows.reduce(
        (total, row) => {
          if (row.requirement.trim() && row.status) {
            total[row.status] += 1;
          }
          return total;
        },
        { evidence: 0, related: 0, gap: 0, verify: 0 },
      ),
    [rows],
  );

  function updateRow(
    id: number,
    changes: Partial<Pick<RequirementRow, "requirement" | "evidence" | "status">>,
  ) {
    setRows((current) =>
      current.map((row) =>
        row.id === id ? { ...row, ...changes } : row,
      ),
    );
  }

  function downloadWorksheet() {
    const populatedRows = rows.filter((row) => row.requirement.trim());
    if (populatedRows.length === 0) return;

    const csvRows = [
      ["Job requirement", "My evidence or notes", "Assessment"],
      ...populatedRows.map((row) => [
        row.requirement.trim(),
        row.evidence.trim(),
        row.status ? STATUS_LABELS[row.status] : "Not assessed",
      ]),
    ];
    const csv = csvRows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "job-requirement-evidence-worksheet.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function resetWorksheet() {
    setRows([{ id: nextRowId.current++, requirement: "", evidence: "", status: "" }]);
  }

  return (
    <section
      aria-labelledby="evidence-worksheet-heading"
      className="rounded-2xl border border-blue-400/20 bg-[var(--app-surface)] p-5 sm:p-7"
    >
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
          Free interactive worksheet
        </p>
        <h2
          id="evidence-worksheet-heading"
          className="mt-2 text-xl font-semibold text-white sm:text-2xl"
        >
          Map job requirements to your real evidence
        </h2>
        <p className="mt-3 text-sm leading-6 text-[var(--app-muted)]">
          Add a requirement from a job posting, note a specific example from
          your work or projects, and mark what you still need to check. This
          helps separate proven skills from assumptions before you apply.
        </p>
      </div>

      <div className="mt-5 space-y-4">
        {rows.map((row, index) => (
          <fieldset
            key={row.id}
            className="rounded-xl border border-white/10 bg-[var(--app-surface-raised)] p-4"
          >
            <legend className="px-1 text-xs font-semibold text-[var(--app-muted)]">
              Requirement {index + 1}
            </legend>
            <div className="grid gap-3 lg:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[var(--app-text)]">
                  Requirement from the posting
                </span>
                <textarea
                  value={row.requirement}
                  maxLength={1000}
                  rows={3}
                  onChange={(event) =>
                    updateRow(row.id, { requirement: event.target.value })
                  }
                  placeholder="Example: Coordinate product launches across design and engineering"
                  className="w-full rounded-lg border border-[#303342] bg-[var(--app-bg)] px-3 py-2 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[var(--app-text)]">
                  Specific evidence or a question to investigate
                </span>
                <textarea
                  value={row.evidence}
                  maxLength={2000}
                  rows={3}
                  onChange={(event) =>
                    updateRow(row.id, { evidence: event.target.value })
                  }
                  placeholder="What did you do, in what context, and what happened? If unknown, write a question to check."
                  className="w-full rounded-lg border border-[#303342] bg-[var(--app-bg)] px-3 py-2 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
                />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[var(--app-text)]">
                  Your assessment
                </span>
                <select
                  value={row.status}
                  onChange={(event) =>
                    updateRow(row.id, {
                      status: parseEvidenceStatus(event.target.value),
                    })
                  }
                  className="min-h-10 max-w-full rounded-lg border border-[#303342] bg-[var(--app-bg)] px-3 text-sm text-[var(--app-text)] outline-none focus:border-blue-400"
                >
                  <option value="">Choose an assessment</option>
                  {STATUS_KEYS.map((value) => (
                    <option key={value} value={value}>
                      {STATUS_LABELS[value]}
                    </option>
                  ))}
                </select>
              </label>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setRows((current) =>
                      current.filter((item) => item.id !== row.id),
                    )
                  }
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/10 px-3 text-xs font-medium text-[var(--app-text)] transition hover:border-rose-300/30 hover:text-rose-200"
                  aria-label={`Remove requirement ${index + 1}`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Remove
                </button>
              )}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const id = nextRowId.current++;
            setRows((current) => [
              ...current,
              { id, requirement: "", evidence: "", status: "" },
            ]);
          }}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 px-3 text-sm font-medium text-[var(--app-text)] transition hover:bg-white/[0.05]"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add requirement
        </button>
        <button
          type="button"
          onClick={downloadWorksheet}
          disabled={!rows.some((row) => row.requirement.trim())}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="size-4" aria-hidden="true" />
          Download worksheet
        </button>
        <button
          type="button"
          onClick={resetWorksheet}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[var(--app-muted)] transition hover:bg-white/[0.05] hover:text-[var(--app-text)]"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Clear worksheet
        </button>
      </div>

      <div
        aria-live="polite"
        className="mt-5 rounded-xl border border-white/10 bg-[var(--app-surface-raised)] p-4"
      >
        <h3 className="text-sm font-semibold text-white">
          Your evidence map
        </h3>
        <ul className="mt-3 flex flex-wrap gap-2 text-xs">
          {STATUS_KEYS.map((key) => (
            <li
              key={key}
              className="rounded-full border border-white/10 bg-[var(--app-surface)] px-3 py-1.5 text-[var(--app-text)]"
            >
              {STATUS_LABELS[key]}: {counts[key]}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-5 text-[var(--app-muted)]">
          This worksheet is processed only in your current browser page. Your
          entries are not sent to JobHunter or saved automatically. Don’t enter
          confidential information from an employer or another person. If ads
          are enabled, third-party advertising may process information as
          described in the{" "}
          <a
            href="/privacy"
            className="text-blue-300 underline decoration-blue-300/40 underline-offset-2 hover:text-blue-200"
          >
            Privacy notice
          </a>
          .
        </p>
      </div>
    </section>
  );
}
