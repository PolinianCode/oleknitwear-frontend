"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/lib/i18n/navigation";
import * as authApi from "@/lib/api/auth";
import Link from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { CheckCircle2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";

function ResetPasswordContent() {
  const { t } = useI18n();
  const a = t.account;
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [invalidToken, setInvalidToken] = useState(false);

  useEffect(() => {
    const tokenParam = searchParams.get("token");
    if (!tokenParam) {
      setInvalidToken(true);
    } else {
      setToken(tokenParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const issue = authApi.passwordIssue(password);
    if (issue) {
      setError(a.errors[issue]);
      return;
    }

    if (password !== confirmPassword) {
      setError(a.errors.passwordMismatch);
      return;
    }

    setSubmitting(true);

    try {
      await authApi.resetPassword(token, password);
      setSuccess(true);

      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (err) {
      const code = authApi.authErrorCode(err);
      setError(code === "generic" ? a.errors.resetFailed : a.errors[code]);
    } finally {
      setSubmitting(false);
    }
  };

  if (invalidToken) {
    return (
      <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto">
            <Breadcrumbs className="mb-8" />

            <h1 className="text-5xl md:text-7xl font-serif text-stone-900 mb-12">
              {a.resetPassword.titleStart} <span className="italic text-brand">{a.resetPassword.titleEmphasis}</span>
            </h1>

            <div className="bg-white p-8 md:p-12 shadow-sm border border-stone-100 text-center">
              <p className="text-red-600 mb-4">{a.errors.resetTokenMissing}</p>
              <Link href="/forgot-password" className="text-sm text-brand hover:underline">
                {a.resetPassword.requestNew}
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans">
      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto">
          <Breadcrumbs className="mb-8" />

          <h1 className="text-5xl md:text-7xl font-serif text-stone-900 mb-12">
            {a.resetPassword.titleStart} <span className="italic text-brand">{a.resetPassword.titleEmphasis}</span>
          </h1>

          <div className="bg-white p-8 md:p-12 shadow-sm border border-stone-100">
            {!success ? (
              <>
                <p className="text-sm text-stone-600 mb-6 font-light">
                  {a.resetPassword.intro}
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                      {a.fields.newPassword}
                    </label>
                    <input
                      required
                      type="password"
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full border-b border-stone-200 py-3 focus:border-brand outline-none transition-colors font-light text-stone-900"
                      placeholder={a.placeholders.password}
                    />
                    <p className="text-xs text-stone-400 mt-1">{a.passwordHint}</p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                      {a.fields.confirmPassword}
                    </label>
                    <input
                      required
                      type="password"
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full border-b border-stone-200 py-3 focus:border-brand outline-none transition-colors font-light text-stone-900"
                      placeholder={a.placeholders.confirmPassword}
                    />
                  </div>

                  {error && (
                    <div className="px-4 py-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded">
                      {error}
                    </div>
                  )}

                  <button
                    disabled={submitting}
                    type="submit"
                    className="w-full bg-stone-900 text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-brand transition-all disabled:bg-stone-300 hover:cursor-pointer"
                  >
                    {submitting ? a.resetPassword.submitting : a.resetPassword.submit}
                  </button>
                </form>
              </>
            ) : (
              <div className="py-8 text-center">
                <CheckCircle2 size={48} className="text-green-600 mx-auto mb-4" />
                <p className="text-lg font-medium text-stone-900 mb-2">
                  {a.resetPassword.successTitle}
                </p>
                <p className="text-sm text-stone-500 mb-6">
                  {a.resetPassword.redirecting}
                </p>
                <Link href="/login" className="text-sm text-brand hover:underline">
                  {a.resetPassword.notRedirected}
                </Link>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-stone-100 text-center">
              <Link href="/login" className="text-sm text-stone-500 hover:text-brand transition-colors">
                {a.resetPassword.backToLogin}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  const { t } = useI18n();
  return (
    <Suspense fallback={
      <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans text-center">
        <div className="container mx-auto px-4">
          <p className="text-stone-600">{t.account.loading}</p>
        </div>
      </main>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
}

