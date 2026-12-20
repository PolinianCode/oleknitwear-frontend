import { useSyncExternalStore } from "react";
import type { CardProduct } from "@/lib/api/types";

const STORAGE_KEY = "recently_viewed_v2";
const LEGACY_STORAGE_KEY = "recently_viewed";
const MAX_ITEMS = 5;
const EMPTY: CardProduct[] = [];

let cachedRaw: string | null = null;
let cachedItems: CardProduct[] = EMPTY;

function parse(raw: string | null): CardProduct[] {
    try {
        const parsed: unknown = JSON.parse(raw || "[]");
        if (!Array.isArray(parsed)) return EMPTY;
        return parsed.filter((item): item is CardProduct => typeof item?.slug === "string" && typeof item?.id === "string");
    } catch {
        return EMPTY;
    }
}

function getSnapshot(): CardProduct[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
        cachedRaw = raw;
        cachedItems = parse(raw);
    }
    return cachedItems;
}

const getServerSnapshot = () => EMPTY;
const subscribe = () => () => {};

export function useRecentlyViewed(): CardProduct[] {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function rememberViewed(product: CardProduct): void {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    const next = [product, ...getSnapshot().filter((item) => item.slug !== product.slug)].slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}
