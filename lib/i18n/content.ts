import type { Locale } from "./config";
import { DEFAULT_LOCALE } from "./config";

type Translatable = Record<string, unknown>;

const asRow = (value: object) => value as Translatable;

export function localizedText(source: object, field: string, locale: Locale): string {
    const row = asRow(source);
    if (locale !== DEFAULT_LOCALE) {
        const translated = row[`${field}_${locale}`];
        if (typeof translated === "string" && translated.trim()) return translated;
    }
    const base = row[field];
    return typeof base === "string" ? base : "";
}

export function localizedRecord(source: object, field: string, locale: Locale): Record<string, string> | undefined {
    const row = asRow(source);
    if (locale !== DEFAULT_LOCALE) {
        const translated = row[`${field}_${locale}`];
        if (translated && typeof translated === "object" && Object.keys(translated).length > 0) {
            return translated as Record<string, string>;
        }
    }
    const base = row[field];
    return base && typeof base === "object" ? (base as Record<string, string>) : undefined;
}

export function localizeProduct<T extends { name: string; description?: string; metadata?: Record<string, string> }>(product: T, locale: Locale): T {
    return {
        ...product,
        name: localizedText(product, "name", locale),
        description: localizedText(product, "description", locale) || undefined,
        metadata: localizedRecord(product, "metadata", locale),
    };
}

export function localizeCategory<T extends { name: string; description?: string | null }>(category: T, locale: Locale): T {
    return {
        ...category,
        name: localizedText(category, "name", locale),
        description: localizedText(category, "description", locale),
    };
}
