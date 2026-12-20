"use client";

import { Suspense, useState, useEffect } from "react";
import { useAuth } from "@/app/context/AuthContext";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/lib/i18n/navigation";
import * as authApi from "@/lib/api/auth";
import Link from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";

export default function LoginPage() {
  return (
    <Suspense fallback={
      <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-stone-300" />
      </main>
    }>
      <LoginContent />
    </Suspense>
  );
}

function safeRedirectPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";
  return value;
}

function LoginContent() {
  const { user, isLoading, login } = useAuth();
  const { locale, t } = useI18n();
  const a = t.account;
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get("from"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showResendVerification, setShowResendVerification] = useState(false);
  const [resendEmail, setResendEmail] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(redirectTo);
    }
  }, [user, isLoading, router, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setShowResendVerification(false);
    setNotice("");
    setSubmitting(true);

    try {
      await login(email, password);
      router.push(redirectTo);
    } catch (err) {
      const code = authApi.authErrorCode(err);
      setError(a.errors[code]);

      if (code === "unverified") {
        setShowResendVerification(true);
        setResendEmail(email);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      await authApi.resendVerification(resendEmail, locale);
      setError("");
      setShowResendVerification(false);
      setNotice(a.login.verificationSent);
    } catch (err) {
      const code = authApi.authErrorCode(err);
      setError(code === "generic" ? a.errors.resendFailed : a.errors[code]);
    }
  };

  if (isLoading) {
    return (
      <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-stone-300" />
      </main>
    );
  }

  if (user) return null;

  return (
    <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans">
      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto">
          <Breadcrumbs className="mb-8" />

          <h1 className="text-5xl md:text-7xl font-serif text-stone-900 mb-12">
            {a.login.titleStart} <span className="italic text-brand">{a.login.titleEmphasis}</span>
          </h1>

          <div className="bg-white p-8 md:p-12 shadow-sm border border-stone-100">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                  {a.fields.email}
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-b border-stone-200 py-3 focus:border-brand outline-none transition-colors font-light text-stone-900"
                  placeholder={a.placeholders.email}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                  {a.fields.password}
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
                <div className="flex justify-end mt-1">
                  <Link href="/forgot-password" className="text-xs text-stone-500 hover:text-brand transition-colors">
                    {a.login.forgotPassword}
                  </Link>
                </div>
              </div>

              {error && (
                <div className="px-4 py-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded">
                  {error}
                </div>
              )}

              {notice && (
                <div className="px-4 py-3 bg-green-50 border border-green-200 text-green-700 text-sm rounded">
                  {notice}
                </div>
              )}

              {showResendVerification && (
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="w-full text-sm text-brand hover:underline"
                >
                  {a.login.resendVerification}
                </button>
              )}

              <button
                disabled={submitting}
                type="submit"
                className="w-full bg-stone-900 text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-brand transition-all disabled:bg-stone-300 hover:cursor-pointer"
              >
                {submitting ? a.login.submitting : a.login.submit}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-stone-100 text-center">
              <p className="text-sm text-stone-500">
                {a.login.noAccount}{" "}
                <Link
                  href="/register"
                  className="text-stone-900 font-medium hover:text-brand transition-colors border-b border-stone-300 pb-0.5"
                >
                  {a.login.createOne}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
