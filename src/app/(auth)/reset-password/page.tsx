"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { AuthSidebar } from "@/components/auth/auth-sidebar";
import { validatePassword } from "@/lib/password-validation";
import { getAuthErrorMessage } from "@/lib/user-facing-errors";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [updated, setUpdated] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setUpdated(true);
      window.setTimeout(() => router.replace("/dashboard"), 1200);
    } catch (updateError: unknown) {
      setError(
        getAuthErrorMessage(
          updateError,
          "We couldn’t update your password. Request a new reset link and try again.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col app-shell md:flex-row">
      <AuthSidebar mode="login" />
      <main className="flex flex-1 items-center justify-center px-6 py-9 sm:px-10 md:px-8 lg:px-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--app-text)]">Choose a new password</h1>
            <p className="mt-1 text-sm text-[var(--app-muted)]">
              Use 7–128 characters, including at least one number and one
              symbol.
            </p>
          </div>
          {updated ? (
            <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400">
              Your password has been updated. Redirecting to your dashboard…
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="new-password" className="mb-1.5 block text-xs font-medium text-[var(--app-muted)]">
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={7}
                  maxLength={128}
                  aria-describedby="new-password-requirements"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] px-4 py-2.5 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                />
                <p id="new-password-requirements" className="mt-1.5 text-[11px] leading-5 text-[var(--app-muted)]">
                  Include at least one number and a symbol, such as ! or #.
                </p>
              </div>
              <div>
                <label htmlFor="confirm-password" className="mb-1.5 block text-xs font-medium text-[var(--app-muted)]">
                  Confirm new password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={7}
                  maxLength={128}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-raised)] px-4 py-2.5 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                />
              </div>
              {error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
              >
                {loading ? "Updating password..." : "Update password"}
              </button>
            </form>
          )}
          <p className="text-center text-xs text-[var(--app-muted)]">
            <Link href="/login" className="font-medium text-blue-400 hover:underline">
              Back to sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
