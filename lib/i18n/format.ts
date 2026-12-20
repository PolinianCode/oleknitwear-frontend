import type { Locale } from "./config";

export type PluralForms = { one: string; few: string; many: string; other: string };

const pluralRules = new Map<Locale, Intl.PluralRules>();

export function fill(template: string, values: Record<string, string | number> = {}): string {
    return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export function plural(locale: Locale, forms: PluralForms, count: number, values: Record<string, string | number> = {}): string {
    let rules = pluralRules.get(locale);
    if (!rules) {
        rules = new Intl.PluralRules(locale);
        pluralRules.set(locale, rules);
    }
    const category = rules.select(count) as keyof PluralForms;
    return fill(forms[category] ?? forms.other, { count, ...values });
}
