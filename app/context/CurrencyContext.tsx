"use client";

import React, { createContext, useContext, useCallback, useMemo, useSyncExternalStore } from "react";
import { CURRENCY_COOKIE, INTL_LOCALES, isCurrency, type CurrencyCode } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/client";

export type { CurrencyCode };

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
    USD: "$",
    EUR: "€",
    PLN: "zł",
    UAH: "₴",
};

const STORAGE_KEY = "ole_currency";

interface PriceInfo {
    price: number;
    salePrice: number | null;
    symbol: string;
    code: CurrencyCode;
}

interface CurrencyContextType {
    currency: CurrencyCode;
    setCurrency: (code: CurrencyCode) => void;
    symbol: string;
    getPrice: (product: PricedProduct) => PriceInfo;
    formatPrice: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export interface PricedProduct {
    is_sale: boolean;
    price_usd: number;
    price_eur: number;
    price_pln: number;
    price_uah: number;
    sale_price_usd?: number | null;
    sale_price_eur?: number | null;
    sale_price_pln?: number | null;
    sale_price_uah?: number | null;
}

export function resolveUnitPrice(product: PricedProduct, currency: CurrencyCode): number {
    const key = currency.toLowerCase() as "usd" | "eur" | "pln" | "uah";
    const salePrice = product[`sale_price_${key}`];

    if (product.is_sale && salePrice) return salePrice;
    return product[`price_${key}`] ?? 0;
}

function getPriceFields(product: PricedProduct, currency: CurrencyCode): PriceInfo {
    const symbol = CURRENCY_SYMBOLS[currency];
    const key = currency.toLowerCase() as "usd" | "eur" | "pln" | "uah";

    const price = product[`price_${key}`] ?? 0;
    const salePrice = product.is_sale ? (product[`sale_price_${key}`] ?? null) : null;

    return { price, salePrice, symbol, code: currency };
}

const currencyListeners = new Set<() => void>();

function subscribeCurrency(listener: () => void) {
    currencyListeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
        currencyListeners.delete(listener);
        window.removeEventListener("storage", listener);
    };
}

function readCookie(name: string): string | null {
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
    return match ? decodeURIComponent(match[1]) : null;
}

function readStoredCurrency(fallback: CurrencyCode): CurrencyCode {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isCurrency(saved)) return saved;
    const regional = readCookie(CURRENCY_COOKIE);
    return isCurrency(regional) ? regional : fallback;
}

export function CurrencyProvider({ children, defaultCurrency }: { children: React.ReactNode; defaultCurrency: CurrencyCode }) {
    const { locale } = useI18n();
    const getSnapshot = useCallback(() => readStoredCurrency(defaultCurrency), [defaultCurrency]);
    const getServerSnapshot = useCallback(() => defaultCurrency, [defaultCurrency]);
    const currency = useSyncExternalStore(subscribeCurrency, getSnapshot, getServerSnapshot);

    const setCurrency = useCallback((code: CurrencyCode) => {
        localStorage.setItem(STORAGE_KEY, code);
        document.cookie = `${CURRENCY_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
        currencyListeners.forEach((listener) => listener());
    }, []);

    const symbol = CURRENCY_SYMBOLS[currency];

    const getPrice = useCallback(
        (product: PricedProduct) => getPriceFields(product, currency),
        [currency]
    );

    const formatPrice = useCallback(
        (amount: number) =>
            new Intl.NumberFormat(INTL_LOCALES[locale], {
                style: "currency",
                currency,
                currencyDisplay: "narrowSymbol",
            }).format(amount),
        [currency, locale]
    );

    const value = useMemo(
        () => ({ currency, setCurrency, symbol, getPrice, formatPrice }),
        [currency, setCurrency, symbol, getPrice, formatPrice]
    );

    return (
        <CurrencyContext.Provider value={value}>
            {children}
        </CurrencyContext.Provider>
    );
}

export function useCurrency() {
    const context = useContext(CurrencyContext);
    if (!context) throw new Error("useCurrency must be used within CurrencyProvider");
    return context;
}
