"use client";

import { useI18n } from "@/lib/i18n/client";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/config";

export type Translated<T> = Record<Locale, T>;

export function emptyTranslated<T>(make: () => T): Translated<T> {
    return { en: make(), pl: make(), uk: make() };
}

export function blankToNull(value: string): string | null {
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
}

interface LanguageTabsProps {
    active: Locale;
    onChange: (locale: Locale) => void;
    missing: (locale: Locale) => boolean;
}

export function LanguageTabs({ active, onChange, missing }: LanguageTabsProps) {
    const { t } = useI18n();
    const l = t.admin.languages;

    return (
        <div role="tablist" aria-label={l.label} className="flex gap-0 mb-5">
            {LOCALES.map((code, i) => {
                const isMissing = missing(code);
                return (
                    <button
                        key={code}
                        type="button"
                        role="tab"
                        aria-selected={active === code}
                        onClick={() => onChange(code)}
                        title={isMissing ? l.missing : LOCALE_LABELS[code].native}
                        className={`flex items-center gap-1.5 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.15em] transition-colors hover:cursor-pointer ${active === code
                            ? "bg-stone-900 text-white"
                            : "bg-white text-stone-400 hover:text-stone-600 border border-stone-200"
                            } ${i === 0 ? "rounded-l" : i === LOCALES.length - 1 ? "rounded-r" : ""}`}
                    >
                        {LOCALE_LABELS[code].short}
                        {isMissing && (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" aria-label={l.missing} />
                        )}
                    </button>
                );
            })}
        </div>
    );
}

export function MissingTranslationBadges({ item }: { item: { name_pl?: string | null; name_uk?: string | null } }) {
    const { t, fill } = useI18n();
    const missing = (["pl", "uk"] as const).filter((code) => !item[`name_${code}`]?.trim());
    if (missing.length === 0) return null;

    return (
        <>
            {missing.map((code) => (
                <span
                    key={code}
                    title={t.admin.languages.missing}
                    className="inline-flex items-center text-[9px] px-1.5 py-0.5 bg-amber-50 text-amber-600 rounded-full font-bold uppercase tracking-wider flex-shrink-0"
                >
                    {fill(t.admin.languages.missingShort, { lang: LOCALE_LABELS[code].short })}
                </span>
            ))}
        </>
    );
}
