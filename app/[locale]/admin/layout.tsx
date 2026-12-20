import type { Metadata } from "next";
import { I18nProvider } from "@/lib/i18n/client";
import { getAdminMessages } from "@/lib/i18n/messages";
import { getI18n, localeAlternates, type LocaleParams } from "@/lib/i18n/server";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
    const { locale, t } = await getI18n(params);
    return {
        alternates: localeAlternates(locale, "/admin"),
        title: t.admin.meta.title,
        description: t.admin.meta.description,
        robots: { index: false, follow: false },
    };
}

export default async function AdminLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: LocaleParams;
}) {
    const { locale } = await getI18n(params);
    return (
        <I18nProvider locale={locale} messages={getAdminMessages(locale)}>
            {children}
        </I18nProvider>
    );
}
