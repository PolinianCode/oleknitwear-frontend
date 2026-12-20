"use client";

import { createContext, useContext, useMemo } from "react";
import type { Messages } from "@/messages/types";
import type { Locale } from "./config";
import { INTL_LOCALES } from "./config";
import { fill, plural, type PluralForms } from "./format";

interface I18nContextValue {
    locale: Locale;
    t: Messages;
    fill: typeof fill;
    plural: (forms: PluralForms, count: number, values?: Record<string, string | number>) => string;
    formatDate: (date: string | Date, options?: Intl.DateTimeFormatOptions) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
    locale,
    messages,
    children,
}: {
    locale: Locale;
    messages: Partial<Messages>;
    children: React.ReactNode;
}) {
    const parent = useContext(I18nContext);
    const value = useMemo<I18nContextValue>(() => {
        const merged = { ...(parent?.t ?? {}), ...messages } as Messages;
        return {
            locale,
            t: merged,
            fill,
            plural: (forms, count, values) => plural(locale, forms, count, values),
            formatDate: (date, options) => new Date(date).toLocaleDateString(INTL_LOCALES[locale], options),
        };
    }, [locale, messages, parent]);

    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
    const context = useContext(I18nContext);
    if (!context) throw new Error("useI18n must be used within I18nProvider");
    return context;
}
