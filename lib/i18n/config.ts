export const LOCALES = ["en", "pl", "uk"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_COOKIE = "NEXT_LOCALE";
export const CURRENCY_COOKIE = "ole_currency";

export type CurrencyCode = "USD" | "EUR" | "PLN" | "UAH";
export const CURRENCIES: CurrencyCode[] = ["PLN", "UAH", "USD", "EUR"];

export const LOCALE_LABELS: Record<Locale, { short: string; native: string }> = {
    en: { short: "EN", native: "English" },
    pl: { short: "PL", native: "Polski" },
    uk: { short: "UA", native: "Українська" },
};

export const INTL_LOCALES: Record<Locale, string> = { en: "en-GB", pl: "pl-PL", uk: "uk-UA" };
export const OG_LOCALES: Record<Locale, string> = { en: "en_US", pl: "pl_PL", uk: "uk_UA" };
export const LOCALE_DEFAULT_CURRENCY: Record<Locale, CurrencyCode> = { en: "USD", pl: "PLN", uk: "UAH" };

const EU_COUNTRIES = new Set([
    "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT",
    "LV", "LT", "LU", "MT", "NL", "PT", "RO", "SK", "SI", "ES", "SE",
]);

export function isLocale(value: unknown): value is Locale {
    return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function isCurrency(value: unknown): value is CurrencyCode {
    return typeof value === "string" && (CURRENCIES as string[]).includes(value);
}

export function localeForCountry(country: string | null | undefined): Locale | null {
    if (country === "PL") return "pl";
    if (country === "UA") return "uk";
    return null;
}

export function currencyForCountry(country: string | null | undefined): CurrencyCode {
    if (country === "PL") return "PLN";
    if (country === "UA") return "UAH";
    if (country && EU_COUNTRIES.has(country)) return "EUR";
    return "USD";
}

export function localeFromAcceptLanguage(header: string | null | undefined): Locale | null {
    if (!header) return null;
    const ranked = header
        .split(",")
        .map((part) => {
            const [tag, q] = part.trim().split(";q=");
            return { lang: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
        })
        .sort((a, b) => b.q - a.q);
    for (const { lang } of ranked) {
        if (lang === "pl") return "pl";
        if (lang === "uk" || lang === "ua") return "uk";
        if (lang === "en") return "en";
    }
    return null;
}

export function splitLocale(pathname: string): { locale: Locale | null; path: string } {
    const segment = pathname.split(/[/?#]/)[1];
    if (isLocale(segment)) {
        const rest = pathname.slice(segment.length + 1);
        return { locale: segment, path: rest.startsWith("/") ? rest : `/${rest}` };
    }
    return { locale: null, path: pathname };
}

export function localizePath(locale: Locale, path: string): string {
    if (!path.startsWith("/") || path.startsWith("//")) return path;
    if (splitLocale(path).locale) return path;
    return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

export const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://ole-knitwear.com";

export function absoluteSiteUrl(locale: Locale, path: string): string {
    return `${SITE_URL}/${locale}${path === "/" ? "" : path}`;
}
