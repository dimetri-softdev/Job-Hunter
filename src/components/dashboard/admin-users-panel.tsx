"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  Shield,
  ShieldOff,
  Trash2,
  Eye,
  UserRound,
  UserRoundX,
} from "lucide-react";
import {
  BILLING_FEATURES,
  type BillingFeatureKey,
} from "@/lib/billing-features";
import {
  getApiErrorMessage,
  getUserFacingError,
} from "@/lib/user-facing-errors";

interface AdminUser {
  id: string;
  email: string;
  createdAt: string;
  lastSignInAt: string | null;
  bannedUntil: string | null;
  isSuspended: boolean;
  isAdmin: boolean;
  isBootstrapAdmin: boolean;
  featureUsesLast30Days: number;
  subscription: {
    plan: string;
    status: string;
    billingInterval: string;
    provider: string | null;
    providerEnvironment: string | null;
    trialEndsAt: string | null;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    paymentFailedAt: string | null;
    canceledAt: string | null;
    cancelAtPeriodEnd: boolean;
    cancellationRequestedAt: string | null;
    cancellationRequestSentAt: string | null;
  } | null;
}

interface UserPage {
  users: AdminUser[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
  totalAdmins: number;
  currentUserId: string;
}

interface AccountDetails {
  account: {
    id: string;
    email: string;
    createdAt: string;
    localProfileCreatedAt: string | null;
    lastSignInAt: string | null;
    bannedUntil: string | null;
    isSuspended: boolean;
  };
  subscription: AdminUser["subscription"];
  usage: {
    featureUsesTotal: number;
    firstFeatureUseAt: string | null;
    lastFeatureUseAt: string | null;
    featureUsesLast30Days: { feature: string; count: number }[];
    trackedApplications: number;
    savedRoadmaps: number;
  };
  featureGrants: {
    id: string;
    feature: string;
    expiresAt: string;
    revokedAt: string | null;
    createdAt: string;
  }[];
  recentAdminActions: {
    actorEmail: string;
    action: string;
    createdAt: string;
  }[];
}

interface AdminRecord {
  userId: string | null;
  email: string;
  source: "environment" | "database";
  createdAt: string | null;
  addedBy: string | null;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export function AdminUsersPanel() {
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [adminFilter, setAdminFilter] = useState("");
  const [suspendedFilter, setSuspendedFilter] = useState("");
  const [users, setUsers] = useState<UserPage | null>(null);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const [selectedDetailsId, setSelectedDetailsId] = useState<string | null>(null);
  const [accountDetails, setAccountDetails] = useState<AccountDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [selectedGrantFeatures, setSelectedGrantFeatures] = useState<
    BillingFeatureKey[]
  >([]);
  const [grantDurationDays, setGrantDurationDays] = useState("14");
  const [deleteCandidate, setDeleteCandidate] = useState<{
    id: string;
    email: string;
    confirmation: string;
  } | null>(null);

  const refresh = useCallback(() => {
    setRefreshToken((token) => token + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadUsers() {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({
        page: String(page),
        ...(search ? { q: search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(planFilter ? { plan: planFilter } : {}),
        ...(adminFilter ? { admin: adminFilter } : {}),
        ...(suspendedFilter ? { suspended: suspendedFilter } : {}),
      });
      try {
        const [userResponse, adminResponse] = await Promise.all([
          fetch(`/api/admin/users?${params}`, {
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch("/api/admin/admins", {
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);
        const [userPayload, adminPayload] = await Promise.all([
          readJson(userResponse),
          readJson(adminResponse),
        ]);
        if (!userResponse.ok) {
          throw new Error(getApiErrorMessage(userPayload, userResponse.status));
        }
        if (!adminResponse.ok) {
          throw new Error(getApiErrorMessage(adminPayload, adminResponse.status));
        }
        if (
          !userPayload ||
          typeof userPayload !== "object" ||
          !("users" in userPayload) ||
          !Array.isArray(userPayload.users) ||
          !adminPayload ||
          typeof adminPayload !== "object" ||
          !("admins" in adminPayload) ||
          !Array.isArray(adminPayload.admins)
        ) {
          throw new Error("The server returned unexpected account data.");
        }
        setUsers(userPayload as UserPage);
        setAdmins(adminPayload.admins as AdminRecord[]);
      } catch (loadError: unknown) {
        if (controller.signal.aborted) return;
        setError(
          getUserFacingError(loadError, "Unable to load accounts."),
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadUsers();
    return () => controller.abort();
  }, [
    adminFilter,
    page,
    planFilter,
    refreshToken,
    search,
    statusFilter,
    suspendedFilter,
  ]);

  useEffect(() => {
    const userId = selectedDetailsId;
    if (typeof userId !== "string") return;
    const controller = new AbortController();
    async function loadAccountDetails() {
      setDetailsLoading(true);
      try {
        const response = await fetch(
          `/api/admin/users/${encodeURIComponent(String(userId))}`,
          { cache: "no-store", signal: controller.signal },
        );
        const payload = await readJson(response);
        if (!response.ok) {
          throw new Error(getApiErrorMessage(payload, response.status));
        }
        if (
          !payload ||
          typeof payload !== "object" ||
          !("account" in payload) ||
          !("usage" in payload)
        ) {
          throw new Error("The server returned unexpected account details.");
        }
        setAccountDetails(payload as AccountDetails);
      } catch (loadError: unknown) {
        if (!controller.signal.aborted) {
          setError(getUserFacingError(loadError, "Unable to load account details."));
        }
      } finally {
        if (!controller.signal.aborted) setDetailsLoading(false);
      }
    }
    void loadAccountDetails();
    return () => controller.abort();
  }, [refreshToken, selectedDetailsId]);

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchDraft.trim());
  }

  function updateFilter(
    setter: (value: string) => void,
    value: string,
  ) {
    setPage(1);
    setter(value);
  }

  async function updateAccount(
    id: string,
    action: "suspend" | "unsuspend" | "promote" | "demote",
  ) {
    setBusyId(id);
    setError(null);
    try {
      let response: Response;
      if (action === "suspend" || action === "unsuspend") {
        response = await fetch("/api/admin/users", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: id, suspended: action === "suspend" }),
        });
      } else if (action === "promote") {
        response = await fetch("/api/admin/admins", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: id }),
        });
      } else {
        response = await fetch(`/api/admin/admins/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
      }
      const payload = await readJson(response);
      if (!response.ok) {
        throw new Error(getApiErrorMessage(payload, response.status));
      }
      refresh();
    } catch (actionError: unknown) {
      setError(
        getUserFacingError(actionError, "Unable to update this account."),
      );
    } finally {
      setBusyId(null);
    }
  }

  async function grantTrial(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch("/api/admin/billing/trials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: id }),
      });
      const payload = await readJson(response);
      if (!response.ok) {
        throw new Error(getApiErrorMessage(payload, response.status));
      }
      refresh();
    } catch (grantError: unknown) {
      setError(
        getUserFacingError(grantError, "Unable to grant this trial."),
      );
    } finally {
      setBusyId(null);
    }
  }

  async function revokeTrial(id: string) {
    if (!window.confirm("End this user's Standard trial now? Their saved data will remain available to view and export.")) {
      return;
    }
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch("/api/admin/billing/trials", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: id }),
      });
      const payload = await readJson(response);
      if (!response.ok) {
        throw new Error(getApiErrorMessage(payload, response.status));
      }
      refresh();
    } catch (revokeError: unknown) {
      setError(
        getUserFacingError(revokeError, "Unable to revoke this trial."),
      );
    } finally {
      setBusyId(null);
    }
  }

  async function grantFeatureAccess(id: string) {
    const durationDays = Number(grantDurationDays);
    if (
      selectedGrantFeatures.length === 0 ||
      !Number.isInteger(durationDays) ||
      durationDays < 1 ||
      durationDays > 365
    ) {
      setError("Choose at least one feature and a duration from 1 to 365 days.");
      return;
    }

    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(id)}/feature-grants`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            features: selectedGrantFeatures,
            durationDays,
          }),
        },
      );
      const payload = await readJson(response);
      if (!response.ok) {
        throw new Error(getApiErrorMessage(payload, response.status));
      }
      setSelectedGrantFeatures([]);
      refresh();
    } catch (grantError: unknown) {
      setError(
        getUserFacingError(grantError, "Unable to grant temporary feature access."),
      );
    } finally {
      setBusyId(null);
    }
  }

  async function revokeFeatureAccess(id: string, grantId: string) {
    if (!window.confirm("Revoke this user's feature access now?")) return;
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(id)}/feature-grants`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ grantId }),
        },
      );
      const payload = await readJson(response);
      if (!response.ok) {
        throw new Error(getApiErrorMessage(payload, response.status));
      }
      refresh();
    } catch (revokeError: unknown) {
      setError(
        getUserFacingError(revokeError, "Unable to revoke feature access."),
      );
    } finally {
      setBusyId(null);
    }
  }

  async function deleteAccount() {
    if (!deleteCandidate) return;
    const { id, confirmation } = deleteCandidate;
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmEmail: confirmation }),
      });
      const payload = await readJson(response);
      if (!response.ok) {
        throw new Error(getApiErrorMessage(payload, response.status));
      }
      setDeleteCandidate(null);
      refresh();
    } catch (deleteError: unknown) {
      setError(getUserFacingError(deleteError, "Unable to delete this account."));
    } finally {
      setBusyId(null);
    }
  }

  const canDelete = (user: AdminUser) =>
    !user.isAdmin && user.id !== users?.currentUserId;

  return (
    <section className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <AccountStat label="Administrators" value={users?.totalAdmins ?? "—"} />
        <AccountStat
          label="Matching accounts"
          value={users?.total ?? "—"}
        />
        <AccountStat
          label="Page"
          value={users ? `${users.page}${users.hasMore ? "+" : ""}` : "—"}
        />
      </div>

      <section className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Shield className="size-4 text-violet-300" aria-hidden="true" />
              Administrator access
            </h2>
            <p className="mt-1 text-xs leading-5 text-[var(--app-muted)]">
              Environment-managed admins are protected. Remove database-managed access here.
            </p>
          </div>
          {admins.length > 0 && (
            <span className="text-xs text-[var(--app-muted)]">
              {admins.length} configured
            </span>
          )}
        </div>
        {admins.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--app-muted)]">
            No administrators are listed. Configure <code>ADMIN_EMAILS</code> to bootstrap access.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[#1f212d]">
            {admins.map((admin) => (
              <li
                key={`${admin.source}-${admin.userId ?? admin.email}`}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="break-all text-sm text-[var(--app-text)]">{admin.email}</p>
                  <p className="mt-1 text-xs text-[var(--app-muted)]">
                    {admin.source === "environment"
                      ? "Protected · ADMIN_EMAILS"
                      : `Added ${admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : ""}`}
                  </p>
                </div>
                {admin.source === "database" && admin.userId && (
                  <button
                    type="button"
                    onClick={() => void updateAccount(admin.userId!, "demote")}
                    disabled={
                      busyId === admin.userId ||
                      admin.userId === users?.currentUserId
                    }
                    title={
                      admin.userId === users?.currentUserId
                        ? "You cannot remove your own administrator access."
                        : "Remove administrator access"
                    }
                    className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[var(--app-border)] px-3 text-xs text-[var(--app-text)] hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {busyId === admin.userId ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ShieldOff className="size-4" aria-hidden="true" />
                    )}
                    Remove admin
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-4">
        <div className="mb-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <UserRound className="size-4 text-violet-300" aria-hidden="true" />
            User accounts
          </h2>
          <p className="mt-1 text-xs leading-5 text-[var(--app-muted)]">
            Search across accounts and review signup, sign-in, subscription, and tracked feature-use metadata.
          </p>
        </div>
        <form onSubmit={applySearch} className="mb-4 flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="admin-user-search">
            Search all accounts
          </label>
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--app-muted)]"
              aria-hidden="true"
            />
            <input
              id="admin-user-search"
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              maxLength={200}
              placeholder="Search by email or user ID"
              className="min-h-10 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] pl-9 pr-3 text-sm text-white placeholder:text-slate-600"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-10 rounded-lg bg-violet-500 px-4 text-sm font-semibold text-white hover:bg-violet-400 disabled:opacity-50"
          >
            Search accounts
          </button>
        </form>
        <div className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <label className="text-xs text-[var(--app-muted)]">
            Subscription status
            <select
              value={statusFilter}
              onChange={(event) => updateFilter(setStatusFilter, event.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-3 text-sm text-[var(--app-text)]"
            >
              <option value="">All statuses</option>
              <option value="NONE">No subscription</option>
              <option value="ACTIVE">Active</option>
              <option value="TRIALING">Trialing</option>
              <option value="PAST_DUE">Past due</option>
              <option value="CANCELED">Canceled</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </label>
          <label className="text-xs text-[var(--app-muted)]">
            Plan
            <select
              value={planFilter}
              onChange={(event) => updateFilter(setPlanFilter, event.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-3 text-sm text-[var(--app-text)]"
            >
              <option value="">All plans</option>
              <option value="basic">Basic</option>
              <option value="starter">Starter</option>
              <option value="standard">Standard</option>
              <option value="lite">Lite</option>
              <option value="premium">Premium</option>
            </select>
          </label>
          <label className="text-xs text-[var(--app-muted)]">
            Administrator
            <select
              value={adminFilter}
              onChange={(event) => updateFilter(setAdminFilter, event.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-3 text-sm text-[var(--app-text)]"
            >
              <option value="">All accounts</option>
              <option value="true">Admins only</option>
              <option value="false">Non-admins</option>
            </select>
          </label>
          <label className="text-xs text-[var(--app-muted)]">
            Account access
            <select
              value={suspendedFilter}
              onChange={(event) => updateFilter(setSuspendedFilter, event.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-3 text-sm text-[var(--app-text)]"
            >
              <option value="">All access states</option>
              <option value="false">Not suspended</option>
              <option value="true">Suspended</option>
            </select>
          </label>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-lg bg-rose-500/10 p-3 text-sm text-rose-200">
            {error}
          </p>
        )}
        {loading && !users ? (
          <p className="flex items-center gap-2 py-6 text-sm text-[var(--app-muted)]">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Loading accounts…
          </p>
        ) : users?.users.length === 0 ? (
          <p className="py-6 text-center text-sm text-[var(--app-muted)]">
            No accounts match the selected search and filters.
          </p>
        ) : (
          <ul className="divide-y divide-[#1f212d]">
            {users?.users.map((user) => {
              const suspended = user.isSuspended;
              const isSelf = user.id === users.currentUserId;
              return (
                <li key={user.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="break-all text-sm font-medium text-white">
                          {user.email || "No email"}
                        </p>
                        {user.isAdmin && (
                          <span className="rounded-full bg-violet-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-200">
                            Admin
                          </span>
                        )}
                        {suspended && (
                          <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-200">
                            Suspended
                          </span>
                        )}
                        {isSelf && (
                          <span className="rounded-full bg-slate-400/10 px-2 py-0.5 text-[10px] text-[var(--app-text)]">
                            You
                          </span>
                        )}
                      </div>
                      <p className="mt-1 break-all font-mono text-[10px] text-slate-600">
                        {user.id}
                      </p>
                      <p className="mt-1 text-xs text-[var(--app-muted)]">
                        Signed up {new Date(user.createdAt).toLocaleDateString()}
                        {user.lastSignInAt &&
                          ` · Last sign-in ${new Date(user.lastSignInAt).toLocaleDateString()}`}
                      </p>
                      <p className="mt-1 text-xs text-[var(--app-muted)]">
                        {user.subscription
                          ? `${user.subscription.plan} · ${user.subscription.status.toLowerCase().replaceAll("_", " ")}${user.subscription.provider === "payfast" ? ` · ${user.subscription.providerEnvironment ?? "environment unknown"}` : ""} · ${user.subscription.billingInterval}${
                              user.subscription.trialEndsAt
                                ? ` · trial ends ${new Date(user.subscription.trialEndsAt).toLocaleDateString()}`
                                : user.subscription.currentPeriodEnd
                                  ? ` · period ends ${new Date(user.subscription.currentPeriodEnd).toLocaleDateString()}`
                                : ""
                            }`
                          : "No subscription"}
                        {user.subscription?.cancelAtPeriodEnd
                          ? " · cancellation scheduled"
                          : ""}
                      </p>
                      <p className="mt-1 text-xs text-[var(--app-muted)]">
                        {user.featureUsesLast30Days} tracked feature uses in the last 30 days
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {!user.subscription && !user.isAdmin && (
                        <button
                          type="button"
                          onClick={() => void grantTrial(user.id)}
                          disabled={busyId === user.id || suspended}
                          className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-violet-400/30 px-3 text-xs text-violet-200 hover:bg-violet-400/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {busyId === user.id ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          ) : null}
                          Grant 14-day Standard trial
                        </button>
                      )}
                      {user.subscription?.status === "TRIALING" && (
                        <button
                          type="button"
                          onClick={() => void revokeTrial(user.id)}
                          disabled={busyId === user.id}
                          className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-rose-400/20 px-3 text-xs text-rose-200 hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {busyId === user.id ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          ) : null}
                          Revoke trial
                        </button>
                      )}
                      {user.isAdmin ? (
                        !user.isBootstrapAdmin && (
                          <button
                            type="button"
                            onClick={() => void updateAccount(user.id, "demote")}
                            disabled={
                              busyId === user.id || isSelf || user.isBootstrapAdmin
                            }
                            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[var(--app-border)] px-3 text-xs text-[var(--app-text)] hover:bg-white/5 disabled:opacity-40"
                          >
                            {busyId === user.id ? (
                              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                            ) : (
                              <ShieldOff className="size-4" aria-hidden="true" />
                            )}
                            Remove admin
                          </button>
                        )
                      ) : (
                        <button
                          type="button"
                          onClick={() => void updateAccount(user.id, "promote")}
                          disabled={busyId === user.id}
                          className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[var(--app-border)] px-3 text-xs text-[var(--app-text)] hover:bg-white/5 disabled:opacity-40"
                        >
                          {busyId === user.id ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Shield className="size-4" aria-hidden="true" />
                          )}
                          Make admin
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setAccountDetails(null);
                          setSelectedGrantFeatures([]);
                          setSelectedDetailsId((current) =>
                            current === user.id ? null : user.id,
                          );
                        }}
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[var(--app-border)] px-3 text-xs text-[var(--app-text)] hover:bg-white/5"
                        aria-expanded={selectedDetailsId === user.id}
                      >
                        <Eye className="size-4" aria-hidden="true" />
                        {selectedDetailsId === user.id ? "Hide details" : "Account details"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void updateAccount(
                            user.id,
                            suspended ? "unsuspend" : "suspend",
                          )
                        }
                        disabled={busyId === user.id || isSelf || user.isAdmin}
                        title={
                          user.isAdmin
                            ? "Remove administrator access before suspension."
                            : isSelf
                              ? "You cannot suspend your own account."
                              : undefined
                        }
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[var(--app-border)] px-3 text-xs text-[var(--app-text)] hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {busyId === user.id ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <UserRoundX className="size-4" aria-hidden="true" />
                        )}
                        {suspended ? "Unsuspend" : "Suspend"}
                      </button>
                      {canDelete(user) && (
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteCandidate((current) =>
                              current?.id === user.id
                                ? null
                                : { id: user.id, email: user.email, confirmation: "" },
                            )
                          }
                          className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-rose-500/30 px-3 text-xs text-rose-200 hover:bg-rose-500/10"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  {selectedDetailsId === user.id && (
                    <div className="mt-4 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] p-4">
                      {detailsLoading ? (
                        <p className="flex items-center gap-2 text-xs text-[var(--app-muted)]">
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          Loading account metadata…
                        </p>
                      ) : accountDetails?.account.id === user.id ? (
                        <div className="space-y-4">
                          <dl className="grid gap-3 text-xs sm:grid-cols-2 xl:grid-cols-4">
                            <DetailValue
                              label="Signup date"
                              value={new Date(accountDetails.account.createdAt).toLocaleDateString()}
                            />
                            <DetailValue
                              label="Last sign-in"
                              value={accountDetails.account.lastSignInAt
                                ? new Date(accountDetails.account.lastSignInAt).toLocaleString()
                                : "Never"}
                            />
                            <DetailValue
                              label="Tracked applications"
                              value={accountDetails.usage.trackedApplications}
                            />
                            <DetailValue
                              label="Saved roadmaps"
                              value={accountDetails.usage.savedRoadmaps}
                            />
                            <DetailValue
                              label="Tracked feature uses"
                              value={accountDetails.usage.featureUsesTotal}
                            />
                            <DetailValue
                              label="First tracked feature use"
                              value={accountDetails.usage.firstFeatureUseAt
                                ? new Date(accountDetails.usage.firstFeatureUseAt).toLocaleDateString()
                                : "No usage recorded"}
                            />
                            <DetailValue
                              label="Latest tracked feature use"
                              value={accountDetails.usage.lastFeatureUseAt
                                ? new Date(accountDetails.usage.lastFeatureUseAt).toLocaleString()
                                : "No usage recorded"}
                            />
                            <DetailValue
                              label="Local profile created"
                              value={accountDetails.account.localProfileCreatedAt
                                ? new Date(accountDetails.account.localProfileCreatedAt).toLocaleDateString()
                                : "Profile not created"}
                            />
                          </dl>
                          {accountDetails.subscription && (
                            <div>
                              <p className="text-xs font-medium text-[var(--app-text)]">
                                Subscription details
                              </p>
                              <dl className="mt-2 grid gap-3 text-xs sm:grid-cols-2 xl:grid-cols-4">
                                <DetailValue
                                  label="Plan and status"
                                  value={`${accountDetails.subscription.plan} · ${accountDetails.subscription.status.toLowerCase().replaceAll("_", " ")}`}
                                />
                                <DetailValue
                                  label="Billing"
                                  value={`${accountDetails.subscription.provider ?? "Provider unavailable"}${accountDetails.subscription.provider === "payfast" ? ` · ${accountDetails.subscription.providerEnvironment ?? "environment unknown"}` : ""} · ${accountDetails.subscription.billingInterval}`}
                                />
                                <DetailValue
                                  label="Period started"
                                  value={accountDetails.subscription.currentPeriodStart
                                    ? new Date(accountDetails.subscription.currentPeriodStart).toLocaleDateString()
                                    : "Not recorded"}
                                />
                                <DetailValue
                                  label="Period ends"
                                  value={accountDetails.subscription.currentPeriodEnd
                                    ? new Date(accountDetails.subscription.currentPeriodEnd).toLocaleDateString()
                                    : "Not recorded"}
                                />
                                <DetailValue
                                  label="Payment issue recorded"
                                  value={accountDetails.subscription.paymentFailedAt
                                    ? new Date(accountDetails.subscription.paymentFailedAt).toLocaleDateString()
                                    : "None"}
                                />
                                <DetailValue
                                  label="Cancellation"
                                  value={accountDetails.subscription.cancelAtPeriodEnd
                                    ? "At period end"
                                    : "Not scheduled"}
                                />
                                <DetailValue
                                  label="Cancellation requested"
                                  value={accountDetails.subscription.cancellationRequestedAt
                                    ? new Date(accountDetails.subscription.cancellationRequestedAt).toLocaleDateString()
                                    : "Not requested"}
                                />
                                <DetailValue
                                  label="Cancellation request sent"
                                  value={accountDetails.subscription.cancellationRequestSentAt
                                    ? new Date(accountDetails.subscription.cancellationRequestSentAt).toLocaleDateString()
                                    : "Not sent"}
                                />
                              </dl>
                            </div>
                          )}
                          {accountDetails.usage.featureUsesLast30Days.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-[var(--app-text)]">
                                Tracked feature use · last 30 days
                              </p>
                              <p className="mt-1 text-xs text-[var(--app-muted)]">
                                {accountDetails.usage.featureUsesLast30Days
                                  .map(({ feature, count }) => `${feature.replaceAll("_", " ")}: ${count}`)
                                  .join(" · ")}
                              </p>
                            </div>
                          )}
                          <section className="space-y-3 border-t border-[var(--app-border)] pt-4">
                            <div>
                              <h3 className="text-xs font-semibold text-[var(--app-text)]">
                                Temporary feature access
                              </h3>
                              <p className="mt-1 text-[11px] leading-5 text-[var(--app-muted)]">
                                Grants bypass plan and monthly usage limits for selected features until they expire. Each grant can be revoked early.
                              </p>
                            </div>
                            {accountDetails.featureGrants.length > 0 ? (
                              <ul className="space-y-2">
                                {accountDetails.featureGrants.map((grant) => {
                                  const active =
                                    !grant.revokedAt &&
                                    new Date(grant.expiresAt).getTime() >
                                      Date.now();
                                  const label =
                                    BILLING_FEATURES.find(
                                      (feature) => feature.key === grant.feature,
                                    )?.label ?? grant.feature.replaceAll("_", " ");
                                  return (
                                    <li
                                      key={grant.id}
                                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--app-border)] bg-black/10 px-3 py-2"
                                    >
                                      <p className="text-xs text-[var(--app-text)]">
                                        {label} ·{" "}
                                        {active
                                          ? `active until ${new Date(grant.expiresAt).toLocaleString()}`
                                          : grant.revokedAt
                                            ? `revoked ${new Date(grant.revokedAt).toLocaleString()}`
                                            : `expired ${new Date(grant.expiresAt).toLocaleString()}`}
                                      </p>
                                      {active && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void revokeFeatureAccess(
                                              accountDetails.account.id,
                                              grant.id,
                                            )
                                          }
                                          disabled={
                                            busyId === accountDetails.account.id
                                          }
                                          className="min-h-8 rounded-md border border-rose-400/20 px-2 text-[11px] text-rose-200 hover:bg-rose-400/10 disabled:opacity-40"
                                        >
                                          Revoke
                                        </button>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            ) : (
                              <p className="text-[11px] text-[var(--app-muted)]">
                                No feature grants recorded for this account.
                              </p>
                            )}
                            <fieldset className="space-y-2">
                              <legend className="text-[11px] font-medium text-[var(--app-text)]">
                                Select features to grant
                              </legend>
                              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                                {BILLING_FEATURES.map((feature) => (
                                  <label
                                    key={feature.key}
                                    className="flex items-center gap-2 rounded-md border border-[var(--app-border)] px-2 py-2 text-[11px] text-[var(--app-text)]"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selectedGrantFeatures.includes(
                                        feature.key,
                                      )}
                                      onChange={(event) =>
                                        setSelectedGrantFeatures((current) =>
                                          event.target.checked
                                            ? [...current, feature.key]
                                            : current.filter(
                                                (item) =>
                                                  item !== feature.key,
                                              ),
                                        )
                                      }
                                      className="size-3.5 accent-violet-500"
                                    />
                                    {feature.label}
                                  </label>
                                ))}
                              </div>
                            </fieldset>
                            <div className="flex flex-wrap items-end gap-2">
                              <label className="text-[11px] text-[var(--app-muted)]">
                                Duration in days (1–365)
                                <input
                                  type="number"
                                  min={1}
                                  max={365}
                                  step={1}
                                  value={grantDurationDays}
                                  onChange={(event) =>
                                    setGrantDurationDays(event.target.value)
                                  }
                                  className="mt-1 block min-h-9 w-28 rounded-lg border border-[var(--app-border)] bg-[var(--app-bg)] px-2 text-sm text-white"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  void grantFeatureAccess(
                                    accountDetails.account.id,
                                  )
                                }
                                disabled={
                                  busyId === accountDetails.account.id ||
                                  selectedGrantFeatures.length === 0
                                }
                                className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-xs font-medium text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {busyId === accountDetails.account.id ? (
                                  <Loader2
                                    className="size-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : null}
                                Grant access
                              </button>
                            </div>
                          </section>
                          {accountDetails.recentAdminActions.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-[var(--app-text)]">
                                Recent admin actions
                              </p>
                              <ul className="mt-2 space-y-1">
                                {accountDetails.recentAdminActions.map((action, index) => (
                                  <li
                                    key={`${action.createdAt}-${action.action}-${index}`}
                                    className="text-xs text-[var(--app-muted)]"
                                  >
                                    {action.action.toLowerCase().replaceAll("_", " ")} by{" "}
                                    {action.actorEmail} ·{" "}
                                    {new Date(action.createdAt).toLocaleString()}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-[var(--app-muted)]">
                          Account details are unavailable. See the error above and try again.
                        </p>
                      )}
                    </div>
                  )}
                  {deleteCandidate?.id === user.id && (
                    <div className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/[0.04] p-3">
                      <p className="text-sm font-medium text-rose-100">
                        Permanently delete this account and its application data?
                      </p>
                      <p className="mt-1 text-xs text-rose-100/70">
                        Type <span className="font-semibold">{user.email}</span> to confirm. This cannot be undone.
                      </p>
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          value={deleteCandidate.confirmation}
                          onChange={(event) =>
                            setDeleteCandidate((current) =>
                              current?.id === user.id
                                ? { ...current, confirmation: event.target.value }
                                : current,
                            )
                          }
                          autoComplete="off"
                          aria-label="Type account email to confirm deletion"
                          className="min-h-10 flex-1 rounded-lg border border-rose-500/30 bg-[var(--app-surface)] px-3 text-sm text-white"
                        />
                        <button
                          type="button"
                          onClick={() => void deleteAccount()}
                          disabled={
                            busyId === user.id ||
                            deleteCandidate.confirmation.trim().toLowerCase() !==
                              user.email.toLowerCase()
                          }
                          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {busyId === user.id && (
                            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          )}
                          Confirm deletion
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteCandidate(null)}
                          className="min-h-10 rounded-lg border border-[var(--app-border)] px-4 text-sm text-[var(--app-text)] hover:bg-white/5"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {users && (page > 1 || users.hasMore) && (
          <nav
            aria-label="User account pages"
            className="mt-4 flex items-center justify-between border-t border-[var(--app-border)] pt-4"
          >
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1 || loading}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[var(--app-border)] px-3 text-xs text-[var(--app-text)] disabled:opacity-40"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Previous
            </button>
            <span className="text-xs text-[var(--app-muted)]">Page {page}</span>
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={!users.hasMore || loading}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[var(--app-border)] px-3 text-xs text-[var(--app-text)] disabled:opacity-40"
            >
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </section>
    </section>
  );
}

function AccountStat({ label, value }: { label: string; value: string | number }) {
  return (
    <article className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] p-4">
      <p className="text-xs font-medium text-[var(--app-muted)]">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </article>
  );
}

function DetailValue({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div>
      <dt className="text-[var(--app-muted)]">{label}</dt>
      <dd className="mt-1 break-words font-medium text-[var(--app-text)]">{value}</dd>
    </div>
  );
}
