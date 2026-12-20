"use client";

import { useState } from "react";
import { useRouter as useNextRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { usePathname } from "@/lib/i18n/navigation";
import { LOCALES, LOCALE_COOKIE, LOCALE_LABELS, localizePath, type Locale } from "@/lib/i18n/config";

function useSwitchLocale() {
    const router = useNextRouter();
    const path = usePathname();
    return (locale: Locale) => {
        document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
        router.push(`${localizePath(locale, path)}${window.location.search}`);
    };
}

export function LanguageDropdown() {
    const { locale, t } = useI18n();
    const switchLocale = useSwitchLocale();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative hidden md:block">
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-label={t.common.header.language}
                aria-expanded={isOpen}
                className="flex items-center gap-1 text-[12px] font-bold tracking-widest uppercase hover:text-brand transition-colors hover:cursor-pointer"
            >
                {LOCALE_LABELS[locale].short}
                <ChevronDown size={12} className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-[-1]" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 mt-4 bg-white shadow-2xl rounded-xl overflow-hidden border border-stone-100 min-w-[160px] py-1 animate-fadeIn">
                        {LOCALES.map((code) => (
                            <button
                                key={code}
                                lang={code}
                                onClick={() => {
                                    setIsOpen(false);
                                    if (code !== locale) switchLocale(code);
                                }}
                                className={`w-full text-left px-4 py-3 text-[12px] tracking-widest transition-colors flex hover:cursor-pointer justify-between items-center ${locale === code ? "text-brand bg-stone-50" : "text-stone-600 hover:bg-stone-50 hover:text-brand"}`}
                            >
                                <span>{LOCALE_LABELS[code].native}</span>
                                <span className="text-[10px] text-stone-400">{LOCALE_LABELS[code].short}</span>
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export function LanguageList({ onSelect }: { onSelect?: () => void }) {
    const { locale } = useI18n();
    const switchLocale = useSwitchLocale();

    return (
        <div className="flex gap-6">
            {LOCALES.map((code) => (
                <button
                    key={code}
                    lang={code}
                    onClick={() => {
                        onSelect?.();
                        if (code !== locale) switchLocale(code);
                    }}
                    className={`text-sm font-bold tracking-widest ${locale === code ? "text-brand border-b-2 border-brand" : "text-stone-500"}`}
                >
                    {LOCALE_LABELS[code].short}
                </button>
            ))}
        </div>
    );
}
