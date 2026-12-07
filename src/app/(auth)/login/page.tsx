"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { AuthSidebar } from "@/components/auth/auth-sidebar";
import { getAuthErrorMessage } from "@/lib/user-facing-errors";
import { OAuthButtons } from "@/components/auth/oauth-buttons";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error } = use(searchParams);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    (Array.isArray(error) ? error[0] : error) === "oauth_callback_failed"
      ? "Sign-in could not be completed. Please try again."
      : null,
  );
  const [loading, setLoading] = useState(false);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg(
          getAuthErrorMessage(
            error,
            "We couldn’t sign you in. Check your details and try again.",
          ),
        );
        setLoading(false);
        return;
      }

      if (data?.session) {
        // Force full reload/navigation so server-side proxy & cookies sync immediately
        window.location.href = "/dashboard";
      } else {
        setErrorMsg(
          "Check your email for a confirmation link. If you’ve already confirmed it, try signing in again.",
        );
        setLoading(false);
      }
    } catch (err: unknown) {
      setErrorMsg(
        getAuthErrorMessage(
          err,
          "We couldn’t sign you in. Please try again.",
        ),
      );
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col app-shell md:flex-row">
      <AuthSidebar mode="login" />

      <main className="flex flex-1 items-center justify-center px-6 py-9 sm:px-10 md:px-8 lg:px-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--app-text)] tracking-tight">
              Welcome back
            </h1>
            <p className="text-sm text-[var(--app-muted)] mt-1">
              Sign in to continue to your dashboard.
            </p>
          </div>

          {errorMsg && (
            <div role="alert" className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs">
              {errorMsg}
            </div>
          )}

          <OAuthButtons mode="login" onError={setErrorMsg} />

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-[var(--app-border)]" />
            <span className="absolute bg-[var(--app-bg)] px-3 font-mono text-xs text-[var(--app-muted)]">
              or continue with email
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-[var(--app-muted)] mb-1.5">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[var(--app-surface-raised)] border border-[var(--app-border)] focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[var(--app-muted)] focus:outline-none transition"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-medium text-[var(--app-muted)]">
                  Password
                </label>
                <Link href="/forgot-password" className="text-xs text-blue-400 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full bg-[var(--app-surface-raised)] border border-[var(--app-border)] focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[var(--app-muted)] focus:outline-none transition pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)] hover:text-[var(--app-text)] text-sm"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm rounded-xl shadow-lg shadow-blue-500/20 transition mt-2 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="text-center text-xs text-[var(--app-muted)]">
            No account yet?{" "}
            <Link
              href="/signup"
              className="text-blue-400 hover:underline font-medium"
            >
              Create one free
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
