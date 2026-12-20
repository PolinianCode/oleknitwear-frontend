import { en } from "@/messages/en";
import { pl } from "@/messages/pl";
import { uk } from "@/messages/uk";
import type { Messages } from "@/messages/types";
import type { Locale } from "./config";

const MESSAGES: Record<Locale, Messages> = { en, pl, uk };

export function getMessages(locale: Locale): Messages {
    return MESSAGES[locale];
}

export function getClientMessages(locale: Locale): Partial<Messages> {
    return { common: MESSAGES[locale].common };
}

export function getAdminMessages(locale: Locale): Partial<Messages> {
    return { admin: MESSAGES[locale].admin };
}
