"use client";

import React, { createContext, useContext, useCallback, useMemo, useSyncExternalStore } from "react";

export type CurrencyCode = "USD" | "EUR" | "PLN" | "UAH";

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

function readStoredCurrency(): CurrencyCode {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && saved in CURRENCY_SYMBOLS ? (saved as CurrencyCode) : "USD";
}

const serverCurrency = (): CurrencyCode => "USD";

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
    const currency = useSyncExternalStore(subscribeCurrency, readStoredCurrency, serverCurrency);

    const setCurrency = useCallback((code: CurrencyCode) => {
        localStorage.setItem(STORAGE_KEY, code);
        currencyListeners.forEach((listener) => listener());
    }, []);

    const symbol = CURRENCY_SYMBOLS[currency];

    const getPrice = useCallback(
        (product: PricedProduct) => getPriceFields(product, currency),
        [currency]
    );

    const formatPrice = useCallback(
        (amount: number) =>
            new Intl.NumberFormat("en-US", {
                style: "currency",
                currency,
                currencyDisplay: "narrowSymbol",
            }).format(amount),
        [currency]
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
