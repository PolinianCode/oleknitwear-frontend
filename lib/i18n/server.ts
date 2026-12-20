import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { INTL_LOCALES, LOCALES, OG_LOCALES, SITE_URL, absoluteSiteUrl, isLocale, type Locale } from "./config";
import { fill, plural, type PluralForms } from "./format";
import { getMessages } from "./messages";

export { SITE_URL };

export type LocaleParams = Promise<{ locale: string }>;

export function assertLocale(value: string): Locale {
    if (!isLocale(value)) notFound();
    return value;
}

export async function getI18n(params: Promise<{ locale: string }>) {
    const locale = assertLocale((await params).locale);
    return i18nFor(locale);
}

export function i18nFor(locale: Locale) {
    return {
        locale,
        t: getMessages(locale),
        fill,
        plural: (forms: PluralForms, count: number, values?: Record<string, string | number>) => plural(locale, forms, count, values),
        formatDate: (date: string | Date, options?: Intl.DateTimeFormatOptions) =>
            new Date(date).toLocaleDateString(INTL_LOCALES[locale], options),
    };
}

export const absoluteUrl = absoluteSiteUrl;

export function localeAlternates(locale: Locale, path: string): Metadata["alternates"] {
    return {
        canonical: absoluteUrl(locale, path),
        languages: {
            ...Object.fromEntries(LOCALES.map((l) => [l, absoluteUrl(l, path)])),
            "x-default": absoluteUrl("en", path),
        },
    };
}

export function ogLocale(locale: Locale) {
    return {
        locale: OG_LOCALES[locale],
        alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALES[l]),
    };
}
