"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/lib/i18n/navigation";
import * as authApi from "@/lib/api/auth";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import Link from "@/lib/i18n/navigation";
import { useI18n } from "@/lib/i18n/client";

type VerifyFailure = "verifyTokenMissing" | "verifyFailed" | "alreadyVerified" | "rateLimited";

function VerifyEmailContent() {
  const { locale, t } = useI18n();
  const a = t.account;
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">(token ? "loading" : "error");
  const [failure, setFailure] = useState<VerifyFailure>("verifyTokenMissing");
  const [requestLocale] = useState(locale);

  useEffect(() => {
    if (!token) return;

    let redirectTimer: ReturnType<typeof setTimeout> | undefined;

    const verify = async () => {
      try {
        await authApi.verifyEmail(token, requestLocale);
        setStatus("success");

        redirectTimer = setTimeout(() => {
          router.push("/login");
        }, 3000);
      } catch (err) {
        const code = authApi.authErrorCode(err);
        setStatus("error");
        setFailure(code === "alreadyVerified" || code === "rateLimited" ? code : "verifyFailed");
      }
    };

    verify();

    return () => clearTimeout(redirectTimer);
  }, [token, router, requestLocale]);

  return (
    <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans">
      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto">
          <Breadcrumbs className="mb-8" />

          <h1 className="text-5xl md:text-7xl font-serif text-stone-900 mb-12">
            {a.verifyEmail.titleStart} <span className="italic text-brand">{a.verifyEmail.titleEmphasis}</span>
          </h1>

          <div className="bg-white p-8 md:p-12 shadow-sm border border-stone-100 text-center">
            {status === "loading" && (
              <div className="py-8">
                <Loader2 size={48} className="animate-spin text-brand mx-auto mb-4" />
                <p className="text-stone-600 font-light">{a.verifyEmail.verifying}</p>
              </div>
            )}

            {status === "success" && (
              <div className="py-8">
                <CheckCircle2 size={48} className="text-green-600 mx-auto mb-4" />
                <p className="text-lg font-medium text-stone-900 mb-2">{a.verifyEmail.success}</p>
                <p className="text-sm text-stone-500">
                  {a.verifyEmail.redirecting}
                </p>
                <Link
                  href="/login"
                  className="inline-block mt-6 text-sm text-brand hover:underline"
                >
                  {a.verifyEmail.notRedirected}
                </Link>
              </div>
            )}

            {status === "error" && (
              <div className="py-8">
                <XCircle size={48} className="text-red-600 mx-auto mb-4" />
                <p className="text-lg font-medium text-red-900 mb-2">{a.verifyEmail.failedTitle}</p>
                <p className="text-sm text-stone-600 mb-6">{a.errors[failure]}</p>
                <Link
                  href="/login"
                  className="inline-block text-sm text-brand hover:underline"
                >
                  {a.verifyEmail.goToLogin}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  const { t } = useI18n();
  return (
    <Suspense fallback={
      <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans">
        <div className="container mx-auto px-4 text-center">
          <p className="text-stone-600">{t.account.loading}</p>
        </div>
      </main>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}

