import type { Metadata } from "next";
import { MessagesScope } from "@/lib/i18n/scope";
import { getI18n, localeAlternates, ogLocale, type LocaleParams } from "@/lib/i18n/server";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  const seo = t.account.seo.verifyEmail;

  return {
    title: seo.title,
    description: seo.description,
    alternates: localeAlternates(locale, "/verify-email"),
    openGraph: { title: seo.title, description: seo.description, ...ogLocale(locale) },
    robots: { index: false, follow: false },
  };
}

export default async function VerifyEmailLayout({ children, params }: { children: React.ReactNode; params: LocaleParams }) {
  const { locale } = await getI18n(params);
  return <MessagesScope locale={locale} namespaces={["account"]}>{children}</MessagesScope>;
}
