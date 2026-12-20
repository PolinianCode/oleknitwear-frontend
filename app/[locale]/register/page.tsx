"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "@/lib/i18n/navigation";
import { authErrorCode, passwordIssue } from "@/lib/api/auth";
import Link from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";

export default function RegisterPage() {
  const { user, isLoading, register } = useAuth();
  const { t, fill } = useI18n();
  const a = t.account;
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/");
    }
  }, [user, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const issue = passwordIssue(password);
    if (issue) {
      setError(a.errors[issue]);
      return;
    }

    setSubmitting(true);

    try {
      await register(email, password, fullName || undefined);
      setSuccess(true);
    } catch (err) {
      setError(a.errors[authErrorCode(err)]);
    } finally {
      setSubmitting(false);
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
            {a.register.titleStart} <span className="italic text-brand">{a.register.titleEmphasis}</span>
          </h1>

          <div className="bg-white p-8 md:p-12 shadow-sm border border-stone-100">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                  {a.fields.fullName}
                </label>
                <input
                  type="text"
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border-b border-stone-200 py-3 focus:border-brand outline-none transition-colors font-light text-stone-900"
                  placeholder={a.placeholders.fullName}
                />
              </div>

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
                <p className="text-xs text-stone-400 mt-1">{a.passwordHint}</p>
              </div>

              {error && (
                <div className="px-4 py-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded">
                  {error}
                </div>
              )}

              {success && (
                <div className="px-4 py-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded">
                  <p className="font-medium mb-1">{a.register.successTitle}</p>
                  <p>{fill(a.register.successText, { email })}</p>
                </div>
              )}

              <button
                disabled={submitting || success}
                type="submit"
                className="w-full bg-stone-900 text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-brand transition-all disabled:bg-stone-300 hover:cursor-pointer"
              >
                {submitting ? a.register.submitting : a.register.submit}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-stone-100 text-center">
              <p className="text-sm text-stone-500">
                {a.register.haveAccount}{" "}
                <Link
                  href="/login"
                  className="text-stone-900 font-medium hover:text-brand transition-colors border-b border-stone-300 pb-0.5"
                >
                  {a.register.signIn}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
