"use client";

import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Check,
  CircleUserRound,
  Compass,
  GraduationCap,
  Loader2,
  Sparkles,
  ShieldCheck,
  Target,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fetcher } from "@/lib/api";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { ApplicationReminderSettings } from "@/components/dashboard/application-reminders";

interface UserProfile {
  id: string;
  name: string | null;
  email: string;
}

interface CareerProfile {
  careerSummary: string;
  skills: string;
  workHistory: string;
  education: string;
  accomplishments: string;
  experienceLevel: string;
  targetRoles: string;
  preferredLocation: string;
  workArrangement: string;
}

interface ApplicationProfileRecord {
  id: string | null;
  userId: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postalCode: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  linkedInUrl: string | null;
  githubUrl: string | null;
  portfolioUrl: string | null;
  noticePeriod: string | null;
  workAuthorization: string | null;
  salaryExpectation: string | null;
  eeoData: Record<string, unknown> | null;
  privacyConsentAccepted: boolean;
  workAuthorizationConsent: boolean;
  salaryExpectationConsent: boolean;
  eeoDataConsent: boolean;
  workHistory: Array<Record<string, unknown>>;
  education: Array<Record<string, unknown>>;
  skills: Array<Record<string, unknown>>;
  savedAnswers: Array<Record<string, unknown>>;
}

interface JobRoleRecommendation {
  roleTitle: string;
  seniority: string;
  matchType: "CLOSE_FIT" | "ADJACENT" | "GROWTH_ROLE";
  reason: string;
  evidence: string[];
  skillsToBuild: string[];
}

const emptyCareerProfile: CareerProfile = {
  careerSummary: "",
  skills: "",
  workHistory: "",
  education: "",
  accomplishments: "",
  experienceLevel: "",
  targetRoles: "",
  preferredLocation: "",
  workArrangement: "Any",
};

const emptyApplicationProfile: ApplicationProfileRecord = {
  id: null,
  userId: "",
  fullName: "",
  email: "",
  phone: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
  addressLine1: "",
  addressLine2: "",
  linkedInUrl: "",
  githubUrl: "",
  portfolioUrl: "",
  noticePeriod: "",
  workAuthorization: "",
  salaryExpectation: "",
  eeoData: null,
  privacyConsentAccepted: false,
  workAuthorizationConsent: false,
  salaryExpectationConsent: false,
  eeoDataConsent: false,
  workHistory: [],
  education: [],
  skills: [],
  savedAnswers: [],
};

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [assistantContextConsent, setAssistantContextConsentState] = useState(false);
  const [assistantConsentError, setAssistantConsentError] = useState<string | null>(null);
  const [assistantWorkspaceContextConsent, setAssistantWorkspaceContextConsent] = useState(false);
  const [assistantWorkspaceConsentError, setAssistantWorkspaceConsentError] = useState<string | null>(null);
  const [careerProfile, setCareerProfile] = useState(emptyCareerProfile);
  const [applicationProfile, setApplicationProfile] =
    useState<ApplicationProfileRecord>(emptyApplicationProfile);
  const [autofillSaving, setAutofillSaving] = useState(false);
  const [autofillSaveError, setAutofillSaveError] = useState<string | null>(
    null,
  );
  const [autofillSaveSuccess, setAutofillSaveSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [recommendationConsent, setRecommendationConsent] = useState(false);
  const [recommendations, setRecommendations] = useState<
    JobRoleRecommendation[]
  >([]);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [recommendationError, setRecommendationError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    async function loadProfile() {
      try {
        const [userProfile, savedCareerProfile, savedApplicationProfile, consent, workspaceConsent] =
          await Promise.all([
            fetcher<UserProfile>("/user"),
            fetcher<Partial<CareerProfile>>("/career-profile"),
            fetcher<ApplicationProfileRecord>("/application-profile"),
            fetcher<{ enabled: boolean }>("/assistant-context-consent"),
            fetcher<{ enabled: boolean }>("/assistant-workspace-context-consent"),
          ]);
        setAssistantContextConsentState(consent.enabled);
        setAssistantWorkspaceContextConsent(workspaceConsent.enabled);
        setProfile(userProfile);
        setCareerProfile({
          careerSummary: savedCareerProfile.careerSummary ?? "",
          skills: savedCareerProfile.skills ?? "",
          workHistory: savedCareerProfile.workHistory ?? "",
          education: savedCareerProfile.education ?? "",
          accomplishments: savedCareerProfile.accomplishments ?? "",
          experienceLevel: savedCareerProfile.experienceLevel ?? "",
          targetRoles: savedCareerProfile.targetRoles ?? "",
          preferredLocation: savedCareerProfile.preferredLocation ?? "",
          workArrangement: savedCareerProfile.workArrangement ?? "Any",
        });
        setApplicationProfile({
          ...emptyApplicationProfile,
          ...savedApplicationProfile,
          workHistory: savedApplicationProfile.workHistory ?? [],
          education: savedApplicationProfile.education ?? [],
          skills: savedApplicationProfile.skills ?? [],
          savedAnswers: savedApplicationProfile.savedAnswers ?? [],
        });
        setProfileSaved(true);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load account details.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function updateCareerProfile<K extends keyof CareerProfile>(
    key: K,
    value: CareerProfile[K],
  ) {
    setCareerProfile((current) => ({ ...current, [key]: value }));
    setProfileSaved(false);
    setRecommendations([]);
    setRecommendationError(null);
  }

  async function handleAssistantContextConsentChange(enabled: boolean) {
    setAssistantConsentError(null);
    try {
      const result = await fetcher<{ enabled: boolean }>(
        "/assistant-context-consent",
        {
          method: "PUT",
          body: JSON.stringify({ enabled }),
        },
      );
      setAssistantContextConsentState(result.enabled);
    } catch (consentError: unknown) {
      setAssistantConsentError(
        consentError instanceof Error
          ? consentError.message
          : "Unable to update Boogly's saved-data permission.",
      );
    }
  }

  async function handleAssistantWorkspaceContextConsentChange(enabled: boolean) {
    setAssistantWorkspaceConsentError(null);
    try {
      const result = await fetcher<{ enabled: boolean }>(
        "/assistant-workspace-context-consent",
        {
          method: "PUT",
          body: JSON.stringify({ enabled }),
        },
      );
      setAssistantWorkspaceContextConsent(result.enabled);
    } catch (consentError: unknown) {
      setAssistantWorkspaceConsentError(
        consentError instanceof Error
          ? consentError.message
          : "Unable to update Boogly's workspace-data permission.",
      );
    }
  }

  async function handleSaveCareerProfile(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      const savedProfile = await fetcher<CareerProfile>("/career-profile", {
        method: "PUT",
        body: JSON.stringify(careerProfile),
      });
      setCareerProfile({
        careerSummary: savedProfile.careerSummary ?? "",
        skills: savedProfile.skills ?? "",
        workHistory: savedProfile.workHistory ?? "",
        education: savedProfile.education ?? "",
        accomplishments: savedProfile.accomplishments ?? "",
        experienceLevel: savedProfile.experienceLevel ?? "",
        targetRoles: savedProfile.targetRoles ?? "",
        preferredLocation: savedProfile.preferredLocation ?? "",
        workArrangement: savedProfile.workArrangement ?? "Any",
      });
      setProfileSaved(true);
      setRecommendations([]);
    } catch (saveError: unknown) {
      setSaveError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save your career profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleRecommendRoles() {
    setRecommendationLoading(true);
    setRecommendationError(null);
    setRecommendations([]);
    try {
      const result = await fetcher<{
        recommendations: JobRoleRecommendation[];
      }>("/career-profile/recommendations", {
        method: "POST",
        body: JSON.stringify({ aiProcessingConsent: recommendationConsent }),
      });
      setRecommendations(result.recommendations);
    } catch (requestError: unknown) {
      setRecommendationError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to suggest job roles.",
      );
    } finally {
      setRecommendationLoading(false);
    }
  }

  async function handleSaveApplicationProfile(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setAutofillSaving(true);
    setAutofillSaveError(null);
    setAutofillSaveSuccess(false);

    try {
      const savedProfile = await fetcher<ApplicationProfileRecord>(
        "/application-profile",
        {
          method: "PUT",
          body: JSON.stringify({
            ...applicationProfile,
            privacyConsentAccepted: applicationProfile.privacyConsentAccepted,
            workHistory: applicationProfile.workHistory ?? [],
            education: applicationProfile.education ?? [],
            skills: applicationProfile.skills ?? [],
            savedAnswers: applicationProfile.savedAnswers ?? [],
          }),
        },
      );

      setApplicationProfile({
        ...emptyApplicationProfile,
        ...savedProfile,
        workHistory: savedProfile.workHistory ?? [],
        education: savedProfile.education ?? [],
        skills: savedProfile.skills ?? [],
        savedAnswers: savedProfile.savedAnswers ?? [],
      });
      setAutofillSaveSuccess(true);
    } catch (saveError: unknown) {
      setAutofillSaveError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save your autofill profile.",
      );
    } finally {
      setAutofillSaving(false);
    }
  }

  const profileFields = [
    careerProfile.careerSummary,
    careerProfile.skills,
    careerProfile.workHistory,
    careerProfile.education,
    careerProfile.accomplishments,
    careerProfile.experienceLevel,
    careerProfile.targetRoles,
    careerProfile.preferredLocation,
  ];
  const completedProfileFields = profileFields.filter((value) =>
    value.trim(),
  ).length;
  const profileCompletion = Math.round(
    (completedProfileFields / profileFields.length) * 100,
  );
  const profileInitial = (profile?.name || profile?.email || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="w-full max-w-5xl space-y-6">
      <DashboardPageHeader
        title="Settings"
        description="Manage your account details and shape the career guidance JobHunter gives you."
      />

      {loading ? (
        <div className="flex h-40 items-center justify-center gap-2 text-[var(--app-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-xs">Loading account details...</span>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] p-4 text-sm text-rose-300"
        >
          {error}
        </div>
      ) : profile ? (
        <div className="space-y-6">
          <ApplicationReminderSettings />
          <section className="overflow-hidden rounded-2xl border border-[#252836] bg-[var(--app-surface-raised)]">
            <div className="flex items-start gap-3 border-b border-[var(--app-border)] px-5 py-5 sm:px-6">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-300">
                <ShieldCheck className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-white">Boogly saved-data access</h2>
                <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--app-muted)]">
                  Choose whether Boogly can use your saved career profile to personalise Career mode conversations. Application and learning data have a separate permission below.
                </p>
              </div>
              <label className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-[var(--app-text)]">
                <input
                  type="checkbox"
                  checked={assistantContextConsent}
                  onChange={(event) =>
                    void handleAssistantContextConsentChange(event.target.checked)
                  }
                  className="size-4 accent-blue-500"
                  aria-label="Allow Boogly to use my saved career profile"
                />
                {assistantContextConsent ? "On" : "Off"}
              </label>
            </div>
            <p className="px-5 py-3 text-[11px] leading-5 text-[var(--app-muted)] sm:px-6">
              This permission is saved to your account. When enabled, Boogly can use your saved career profile in new Career mode messages. Turning it off takes effect on the next message.
            </p>
            {assistantConsentError ? (
              <p role="alert" className="px-5 pb-3 text-xs text-rose-400 sm:px-6">
                {assistantConsentError}
              </p>
            ) : null}
          </section>
          <section className="overflow-hidden rounded-2xl border border-[#252836] bg-[var(--app-surface-raised)]">
            <div className="flex items-start gap-3 border-b border-[var(--app-border)] px-5 py-5 sm:px-6">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-300">
                <ShieldCheck className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-white">Boogly application & learning access</h2>
                <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--app-muted)]">
                  Separately choose whether Boogly can use your saved application statuses, job-fit summaries, and learning roadmap progress in Career mode. Private notes, contact details, full job descriptions, offer details, and project proof notes are excluded.
                </p>
              </div>
              <label className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-[var(--app-text)]">
                <input
                  type="checkbox"
                  checked={assistantWorkspaceContextConsent}
                  onChange={(event) =>
                    void handleAssistantWorkspaceContextConsentChange(event.target.checked)
                  }
                  className="size-4 accent-blue-500"
                  aria-label="Allow Boogly to use my application and learning progress"
                />
                {assistantWorkspaceContextConsent ? "On" : "Off"}
              </label>
            </div>
            <p className="px-5 py-3 text-[11px] leading-5 text-[var(--app-muted)] sm:px-6">
              This is a separate account permission and is off by default. Turning it off prevents Boogly from loading application and learning records on the next message.
            </p>
            {assistantWorkspaceConsentError ? (
              <p role="alert" className="px-5 pb-3 text-xs text-rose-400 sm:px-6">
                {assistantWorkspaceConsentError}
              </p>
            ) : null}
          </section>
          <section className="overflow-hidden rounded-2xl border border-[#252836] bg-[var(--app-surface-raised)]">
            <div className="flex flex-wrap items-center gap-4 bg-gradient-to-r from-blue-500/[0.09] via-transparent to-violet-500/[0.06] p-5 sm:p-6">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-xl font-semibold text-blue-200">
                {profileInitial}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-white">
                    {profile.name || "Your account"}
                  </h2>
                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    Account active
                  </span>
                </div>
                <p className="mt-1 break-all text-sm text-[var(--app-muted)]">
                  {profile.email}
                </p>
              </div>
              <div className="rounded-lg border border-[#303342] bg-[var(--app-surface)]/70 px-3 py-2 text-[11px] text-[var(--app-muted)]">
                Managed by your sign-in provider
              </div>
            </div>
            <div className="grid gap-0 border-t border-[var(--app-border)] sm:grid-cols-2 sm:divide-x sm:divide-[#1f212d]">
              <div className="flex items-center gap-3 px-5 py-4 sm:px-6">
                <User className="size-4 text-[var(--app-muted)]" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--app-muted)]">
                    Account name
                  </p>
                  <p className="mt-1 truncate text-sm text-slate-200">
                    {profile.name || "Not set"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 border-t border-[var(--app-border)] px-5 py-4 sm:border-t-0 sm:px-6">
                <CircleUserRound className="size-4 text-[var(--app-muted)]" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--app-muted)]">
                    Sign-in email
                  </p>
                  <p className="mt-1 truncate text-sm text-slate-200">
                    {profile.email}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-[#252836] bg-[var(--app-surface-raised)]">
            <div className="border-b border-[var(--app-border)] px-5 py-5 sm:px-6">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-300">
                  <BriefcaseBusiness className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Autofill &amp; apply profile
                  </h2>
                  <p className="mt-1 max-w-xl text-xs leading-5 text-[var(--app-muted)]">
                    Save the details a browser extension can reuse to prefill
                    job forms. Sensitive fields stay off unless you explicitly
                    opt in for each one.
                  </p>
                </div>
              </div>
            </div>
            <form onSubmit={handleSaveApplicationProfile}>
              <div className="space-y-5 px-5 py-5 sm:px-6 sm:py-6">
                <label className="flex items-start gap-3 rounded-xl border border-[#2b2e3b] bg-[var(--app-surface)] p-4 text-xs leading-5 text-[var(--app-muted)]">
                  <input
                    type="checkbox"
                    checked={applicationProfile.privacyConsentAccepted}
                    onChange={(event) =>
                      setApplicationProfile((current) => ({
                        ...current,
                        privacyConsentAccepted: event.target.checked,
                      }))
                    }
                    className="mt-0.5 size-4 shrink-0 accent-blue-500"
                  />
                  <span>
                    I consent to storing and reusing my application profile for
                    autofill on job forms. This profile is never used to submit
                    applications on my behalf, and any sensitive fields remain
                    off unless I explicitly opt in.
                  </span>
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      Full name
                    </label>
                    <Input
                      value={applicationProfile.fullName ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          fullName: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      Email
                    </label>
                    <Input
                      value={applicationProfile.email ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          email: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      Phone
                    </label>
                    <Input
                      value={applicationProfile.phone ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          phone: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      Notice period
                    </label>
                    <Input
                      value={applicationProfile.noticePeriod ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          noticePeriod: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      City
                    </label>
                    <Input
                      value={applicationProfile.city ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          city: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      State
                    </label>
                    <Input
                      value={applicationProfile.state ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          state: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      Country
                    </label>
                    <Input
                      value={applicationProfile.country ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          country: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      Postal code
                    </label>
                    <Input
                      value={applicationProfile.postalCode ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          postalCode: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      Address line 1
                    </label>
                    <Input
                      value={applicationProfile.addressLine1 ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          addressLine1: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      Address line 2
                    </label>
                    <Input
                      value={applicationProfile.addressLine2 ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          addressLine2: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      LinkedIn
                    </label>
                    <Input
                      value={applicationProfile.linkedInUrl ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          linkedInUrl: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      GitHub
                    </label>
                    <Input
                      value={applicationProfile.githubUrl ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          githubUrl: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-medium text-[var(--app-text)]">
                      Portfolio
                    </label>
                    <Input
                      value={applicationProfile.portfolioUrl ?? ""}
                      onChange={(event) =>
                        setApplicationProfile((current) => ({
                          ...current,
                          portfolioUrl: event.target.value,
                        }))
                      }
                      className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white"
                    />
                  </div>
                </div>

                <div className="space-y-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                    Sensitive fields (opt-in only)
                  </h3>
                  <div className="space-y-3 text-xs text-[var(--app-text)]">
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={applicationProfile.workAuthorizationConsent}
                        onChange={(event) =>
                          setApplicationProfile((current) => ({
                            ...current,
                            workAuthorizationConsent: event.target.checked,
                            workAuthorization: event.target.checked
                              ? (current.workAuthorization ?? "")
                              : "",
                          }))
                        }
                        className="size-4 accent-amber-500"
                      />
                      I consent to saving my work authorization status for form
                      autofill.
                    </label>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-[var(--app-text)]">
                        Work authorization
                      </label>
                      <Input
                        value={applicationProfile.workAuthorization ?? ""}
                        onChange={(event) =>
                          setApplicationProfile((current) => ({
                            ...current,
                            workAuthorization: event.target.value,
                          }))
                        }
                        disabled={!applicationProfile.workAuthorizationConsent}
                        className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="US Citizen, H-1B, etc."
                      />
                    </div>
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={applicationProfile.salaryExpectationConsent}
                        onChange={(event) =>
                          setApplicationProfile((current) => ({
                            ...current,
                            salaryExpectationConsent: event.target.checked,
                            salaryExpectation: event.target.checked
                              ? (current.salaryExpectation ?? "")
                              : "",
                          }))
                        }
                        className="size-4 accent-amber-500"
                      />
                      I consent to saving my salary expectation for form
                      autofill.
                    </label>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-[var(--app-text)]">
                        Salary expectation
                      </label>
                      <Input
                        value={applicationProfile.salaryExpectation ?? ""}
                        onChange={(event) =>
                          setApplicationProfile((current) => ({
                            ...current,
                            salaryExpectation: event.target.value,
                          }))
                        }
                        disabled={!applicationProfile.salaryExpectationConsent}
                        className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="$120,000"
                      />
                    </div>
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={applicationProfile.eeoDataConsent}
                        onChange={(event) =>
                          setApplicationProfile((current) => ({
                            ...current,
                            eeoDataConsent: event.target.checked,
                            eeoData: event.target.checked
                              ? (current.eeoData ?? {})
                              : null,
                          }))
                        }
                        className="size-4 accent-amber-500"
                      />
                      I consent to saving EEO or demographic data for form
                      autofill.
                    </label>
                  </div>
                </div>

                {autofillSaveError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-500/20 bg-rose-500/[0.06] px-3 py-2.5 text-xs text-rose-300"
                  >
                    {autofillSaveError}
                  </div>
                )}
                {autofillSaveSuccess && (
                  <div
                    role="status"
                    className="rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2.5 text-xs text-emerald-300"
                  >
                    Autofill profile saved.
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--app-border)] bg-[var(--app-surface)]/60 px-5 py-4 sm:px-6">
                <p className="text-[11px] text-[var(--app-muted)]">
                  Saved values are reused only for field matching in the browser
                  extension.
                </p>
                <Button
                  type="submit"
                  disabled={
                    autofillSaving || !applicationProfile.privacyConsentAccepted
                  }
                  className="bg-blue-600 text-white hover:bg-blue-500"
                >
                  {autofillSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  {autofillSaving
                    ? "Saving profile..."
                    : "Save autofill profile"}
                </Button>
              </div>
            </form>
          </section>

          <section className="overflow-hidden rounded-2xl border border-[#252836] bg-[var(--app-surface-raised)]">
            <div className="border-b border-[var(--app-border)] px-5 py-5 sm:px-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-300">
                    <BriefcaseBusiness className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Career profile
                    </h2>
                    <p className="mt-1 max-w-xl text-xs leading-5 text-[var(--app-muted)]">
                      Add the experience and preferences you want career
                      suggestions to use. More detail helps make them more
                      relevant.
                    </p>
                  </div>
                </div>
                <div className="min-w-44 rounded-xl border border-[#2b2e3b] bg-[var(--app-surface)] px-3 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--app-muted)]">
                      Profile detail
                    </span>
                    <span className="text-xs font-semibold text-slate-200">
                      {completedProfileFields}/{profileFields.length}
                    </span>
                  </div>
                  <div
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#252836]"
                    role="progressbar"
                    aria-label="Career profile detail"
                    aria-valuemin={0}
                    aria-valuemax={profileFields.length}
                    aria-valuenow={completedProfileFields}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-400 transition-all"
                      style={{ width: `${profileCompletion}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
            <form onSubmit={handleSaveCareerProfile}>
              <div className="space-y-6 px-5 py-5 sm:px-6 sm:py-6">
                <section className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-[var(--app-border)] pb-3">
                    <Target className="size-4 text-blue-300" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--app-text)]">
                      Professional snapshot
                    </h3>
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="career-summary"
                      className="text-xs font-medium text-[var(--app-text)]"
                    >
                      Experience summary
                    </label>
                    <Textarea
                      id="career-summary"
                      value={careerProfile.careerSummary}
                      onChange={(event) =>
                        updateCareerProfile("careerSummary", event.target.value)
                      }
                      maxLength={2500}
                      rows={4}
                      placeholder="Describe your work, projects, education, or career change in a few sentences."
                      className="resize-y border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white placeholder:text-[var(--app-muted)]"
                    />
                    <p className="text-right text-[11px] text-[var(--app-muted)]">
                      {careerProfile.careerSummary.length.toLocaleString()} /
                      2,500
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="career-skills"
                      className="text-xs font-medium text-[var(--app-text)]"
                    >
                      Skills
                    </label>
                    <Textarea
                      id="career-skills"
                      value={careerProfile.skills}
                      onChange={(event) =>
                        updateCareerProfile("skills", event.target.value)
                      }
                      maxLength={2500}
                      rows={3}
                      placeholder="Python, SQL, customer support, project coordination..."
                      className="resize-y border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white placeholder:text-[var(--app-muted)]"
                    />
                    <p className="text-right text-[11px] text-[var(--app-muted)]">
                      {careerProfile.skills.length.toLocaleString()} / 2,500
                    </p>
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-[var(--app-border)] pb-3">
                    <GraduationCap className="size-4 text-emerald-300" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--app-text)]">
                      Experience and evidence
                    </h3>
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="career-work-history"
                      className="text-xs font-medium text-[var(--app-text)]"
                    >
                      Work history{" "}
                      <span className="text-[var(--app-muted)]">(optional)</span>
                    </label>
                    <Textarea
                      id="career-work-history"
                      value={careerProfile.workHistory}
                      onChange={(event) =>
                        updateCareerProfile("workHistory", event.target.value)
                      }
                      maxLength={6000}
                      rows={5}
                      placeholder="Role, employer, dates, responsibilities, and relevant tools or methods. One position per paragraph."
                      className="resize-y border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white placeholder:text-[var(--app-muted)]"
                    />
                    <p className="text-right text-[11px] text-[var(--app-muted)]">
                      {careerProfile.workHistory.length.toLocaleString()} /
                      6,000
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="career-education"
                      className="text-xs font-medium text-[var(--app-text)]"
                    >
                      Education{" "}
                      <span className="text-[var(--app-muted)]">(optional)</span>
                    </label>
                    <Textarea
                      id="career-education"
                      value={careerProfile.education}
                      onChange={(event) =>
                        updateCareerProfile("education", event.target.value)
                      }
                      maxLength={3500}
                      rows={3}
                      placeholder="Qualification, institution, field of study, and completion year."
                      className="resize-y border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white placeholder:text-[var(--app-muted)]"
                    />
                    <p className="text-right text-[11px] text-[var(--app-muted)]">
                      {careerProfile.education.length.toLocaleString()} / 3,500
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="career-accomplishments"
                      className="text-xs font-medium text-[var(--app-text)]"
                    >
                      Accomplishments{" "}
                      <span className="text-[var(--app-muted)]">(optional)</span>
                    </label>
                    <Textarea
                      id="career-accomplishments"
                      value={careerProfile.accomplishments}
                      onChange={(event) =>
                        updateCareerProfile(
                          "accomplishments",
                          event.target.value,
                        )
                      }
                      maxLength={3500}
                      rows={3}
                      placeholder="Projects delivered, measurable outcomes, awards, certifications, or portfolio work."
                      className="resize-y border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white placeholder:text-[var(--app-muted)]"
                    />
                    <p className="text-right text-[11px] text-[var(--app-muted)]">
                      {careerProfile.accomplishments.length.toLocaleString()} /
                      3,500
                    </p>
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-[var(--app-border)] pb-3">
                    <Compass className="size-4 text-amber-300" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--app-text)]">
                      What you&apos;re looking for
                    </h3>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor="experience-level"
                        className="text-xs font-medium text-[var(--app-text)]"
                      >
                        Experience level
                      </label>
                      <select
                        id="experience-level"
                        value={careerProfile.experienceLevel}
                        onChange={(event) =>
                          updateCareerProfile(
                            "experienceLevel",
                            event.target.value,
                          )
                        }
                        className="h-10 w-full rounded-lg border border-[#2b2e3b] bg-[var(--app-bg)] px-3 text-sm text-white outline-none focus-visible:border-blue-400"
                      >
                        <option value="">Not specified</option>
                        <option value="Student">Student</option>
                        <option value="Entry level">Entry level</option>
                        <option value="Junior">Junior</option>
                        <option value="Mid-level">Mid-level</option>
                        <option value="Senior">Senior</option>
                        <option value="Career changer">Career changer</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="preferred-location"
                        className="text-xs font-medium text-[var(--app-text)]"
                      >
                        Preferred location
                      </label>
                      <Input
                        id="preferred-location"
                        value={careerProfile.preferredLocation}
                        onChange={(event) =>
                          updateCareerProfile(
                            "preferredLocation",
                            event.target.value,
                          )
                        }
                        maxLength={160}
                        placeholder="City, region, or country"
                        className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white placeholder:text-[var(--app-muted)]"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor="target-roles"
                        className="text-xs font-medium text-[var(--app-text)]"
                      >
                        Roles of interest{" "}
                        <span className="text-[var(--app-muted)]">(optional)</span>
                      </label>
                      <Input
                        id="target-roles"
                        value={careerProfile.targetRoles}
                        onChange={(event) =>
                          updateCareerProfile("targetRoles", event.target.value)
                        }
                        maxLength={500}
                        placeholder="Junior Python developer, QA analyst"
                        className="h-10 border-[#2b2e3b] bg-[var(--app-bg)] text-sm text-white placeholder:text-[var(--app-muted)]"
                      />
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="work-arrangement"
                        className="text-xs font-medium text-[var(--app-text)]"
                      >
                        Work arrangement
                      </label>
                      <select
                        id="work-arrangement"
                        value={careerProfile.workArrangement}
                        onChange={(event) =>
                          updateCareerProfile(
                            "workArrangement",
                            event.target.value,
                          )
                        }
                        className="h-10 w-full rounded-lg border border-[#2b2e3b] bg-[var(--app-bg)] px-3 text-sm text-white outline-none focus-visible:border-blue-400"
                      >
                        <option value="Any">Any</option>
                        <option value="Remote">Remote</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="On-site">On-site</option>
                      </select>
                    </div>
                  </div>
                </section>
                {saveError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-500/20 bg-rose-500/[0.06] px-3 py-2.5 text-xs text-rose-300"
                  >
                    {saveError}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--app-border)] bg-[var(--app-surface)]/60 px-5 py-4 sm:px-6">
                <p className="text-[11px] text-[var(--app-muted)]">
                  {profileSaved
                    ? "Your career profile is up to date."
                    : "Remember to save your changes before requesting suggestions."}
                </p>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 text-white hover:bg-blue-500"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : profileSaved ? (
                    <Check className="h-4 w-4" />
                  ) : null}
                  {saving
                    ? "Saving profile..."
                    : profileSaved
                      ? "Profile saved"
                      : "Save career profile"}
                </Button>
              </div>
            </form>
          </section>

          <section className="overflow-hidden rounded-2xl border border-[#252836] bg-[var(--app-surface-raised)]">
            <div className="border-b border-[var(--app-border)] px-5 py-5 sm:px-6">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-300">
                  <Sparkles className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Suggested roles
                  </h2>
                  <p className="mt-1 max-w-xl text-xs leading-5 text-[var(--app-muted)]">
                    Explore roles based on your saved experience and
                    preferences. Suggestions are starting points, not a
                    guarantee of job fit.
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              <label className="flex items-start gap-3 rounded-xl border border-[#2b2e3b] bg-[var(--app-surface)] p-4 text-xs leading-5 text-[var(--app-muted)]">
                <input
                  type="checkbox"
                  checked={recommendationConsent}
                  onChange={(event) =>
                    setRecommendationConsent(event.target.checked)
                  }
                  className="mt-0.5 size-4 shrink-0 accent-emerald-500"
                />
                <span>
                  Send my saved career profile to Groq to generate role
                  suggestions. Your profile is only sent when you request
                  suggestions.
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  onClick={handleRecommendRoles}
                  disabled={
                    !profileSaved ||
                    !recommendationConsent ||
                    recommendationLoading
                  }
                  className="bg-emerald-600 text-white hover:bg-emerald-500"
                >
                  {recommendationLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="size-4" />
                  )}
                  {recommendationLoading
                    ? "Finding suitable roles..."
                    : recommendations.length > 0
                      ? "Refresh suggestions"
                      : "Suggest job roles"}
                </Button>
                {!profileSaved && (
                  <p className="text-xs text-amber-300">
                    Save your profile changes first.
                  </p>
                )}
              </div>
              {recommendationError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-500/20 bg-rose-500/[0.06] px-3 py-2.5 text-xs text-rose-300"
                >
                  {recommendationError}
                </div>
              )}
              {recommendations.length > 0 && (
                <div className="grid gap-3 border-t border-[var(--app-border)] pt-4 md:grid-cols-2">
                  {recommendations.map((recommendation) => (
                    <article
                      key={recommendation.roleTitle}
                      className="rounded-xl border border-[#252836] bg-[var(--app-surface)] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-white">
                          {recommendation.roleTitle}
                        </h3>
                        <span className="rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-emerald-300">
                          {recommendation.matchType
                            .replaceAll("_", " ")
                            .toLowerCase()}
                        </span>
                      </div>
                      {recommendation.seniority && (
                        <p className="mt-1.5 text-[11px] text-[var(--app-muted)]">
                          {recommendation.seniority}
                        </p>
                      )}
                      <p className="mt-2 text-xs leading-5 text-[var(--app-text)]">
                        {recommendation.reason}
                      </p>
                      {recommendation.evidence.length > 0 && (
                        <div className="mt-3">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--app-muted)]">
                            Profile evidence
                          </p>
                          <p className="mt-1 text-xs leading-5 text-[var(--app-muted)]">
                            {recommendation.evidence.join(" · ")}
                          </p>
                        </div>
                      )}
                      {recommendation.skillsToBuild.length > 0 && (
                        <div className="mt-3 border-t border-[var(--app-border)] pt-3">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-300/80">
                            Skills to build
                          </p>
                          <p className="mt-1 text-xs leading-5 text-amber-200/80">
                            {recommendation.skillsToBuild.join(" · ")}
                          </p>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
