"use client";

import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import useSWR from 'swr';
import { useAuth } from './AuthContext';
import { useCurrency, resolveUnitPrice } from './CurrencyContext';
import * as cartApi from '@/lib/api/cart';
import type { CardProduct } from '@/lib/api/types';
import { useI18n } from '@/lib/i18n/client';
import { localizedText } from '@/lib/i18n/content';

const GUEST_CART_KEY = "ole_cart_v2";
const LEGACY_GUEST_CART_KEY = "ole_cart";
const PLACEHOLDER_IMAGE = "/images/placeholder.svg";

interface CartItem {
    id: string;
    product_id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

interface GuestProduct {
    id: string;
    name: string;
    name_pl?: string | null;
    name_uk?: string | null;
    image: string;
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

interface GuestCartItem {
    product: GuestProduct;
    quantity: number;
}

interface CartContextType {
    cart: CartItem[];
    addToCart: (product: CardProduct, quantity?: number) => Promise<void>;
    removeFromCart: (id: string) => Promise<void>;
    updateQuantity: (id: string, delta: number) => Promise<void>;
    isCartOpen: boolean;
    setIsCartOpen: (open: boolean) => void;
    totalPrice: number;
    isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function firstImageUrl(product: CardProduct): string {
    const images = [...(product.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
    return images[0]?.url ?? PLACEHOLDER_IMAGE;
}

function toGuestProduct(product: CardProduct): GuestProduct {
    return {
        id: String(product.id),
        name: product.name,
        name_pl: product.name_pl ?? null,
        name_uk: product.name_uk ?? null,
        image: firstImageUrl(product),
        is_sale: product.is_sale,
        price_usd: product.price_usd,
        price_eur: product.price_eur,
        price_pln: product.price_pln,
        price_uah: product.price_uah,
        sale_price_usd: product.sale_price_usd,
        sale_price_eur: product.sale_price_eur,
        sale_price_pln: product.sale_price_pln,
        sale_price_uah: product.sale_price_uah,
    };
}

function readGuestCart(): GuestCartItem[] {
    try {
        const raw = localStorage.getItem(GUEST_CART_KEY);
        if (!raw) return [];

        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        return parsed.filter(
            (item): item is GuestCartItem =>
                !!item?.product?.id && typeof item.quantity === "number" && item.quantity > 0
        );
    } catch {
        localStorage.removeItem(GUEST_CART_KEY);
        return [];
    }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
    const { user, isLoading: authLoading } = useAuth();
    const { currency } = useCurrency();
    const { locale } = useI18n();
    const [guestCart, setGuestCart] = useState<GuestCartItem[]>([]);
    const [isGuestCartHydrated, setIsGuestCartHydrated] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);

    const { data: serverCart, isLoading: cartLoading, mutate: mutateCart } = useSWR(
        user && !isSyncing ? cartApi.SWR_KEY_CART : null,
        cartApi.getCart
    );

    useEffect(() => {
        if (user || authLoading) return;

        localStorage.removeItem(LEGACY_GUEST_CART_KEY);
        setGuestCart(readGuestCart());
        setIsGuestCartHydrated(true);
    }, [user, authLoading]);

    useEffect(() => {
        if (user || authLoading || !isGuestCartHydrated) return;

        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestCart));
    }, [guestCart, user, authLoading, isGuestCartHydrated]);

    useEffect(() => {
        if (!user || authLoading) return;

        const stored = readGuestCart();
        if (stored.length === 0) return;

        let cancelled = false;

        const syncGuestCart = async () => {
            setIsSyncing(true);

            try {
                const synced = await cartApi.syncCart(
                    stored.map(item => ({ product_id: item.product.id, quantity: item.quantity }))
                );

                localStorage.removeItem(GUEST_CART_KEY);
                setGuestCart([]);

                if (!cancelled) await mutateCart(synced, { revalidate: false });
            } catch (e) {
                console.error("Cart sync failed", e);
            } finally {
                setIsSyncing(false);
            }
        };

        syncGuestCart();

        return () => {
            cancelled = true;
        };
    }, [user, authLoading, mutateCart]);

    const displayCart = useMemo<CartItem[]>(() => {
        if (user) {
            if (!serverCart) return [];

            return serverCart.items.map(item => ({
                id: item.id,
                product_id: item.product_id,
                name: localizedText(item.product, "name", locale),
                price: resolveUnitPrice(item.product, currency),
                quantity: item.quantity,
                image: item.product.product_images?.[0]?.url || PLACEHOLDER_IMAGE,
            }));
        }

        return guestCart.map(({ product, quantity }) => ({
            id: product.id,
            product_id: product.id,
            name: localizedText(product, "name", locale),
            price: resolveUnitPrice(product, currency),
            quantity,
            image: product.image,
        }));
    }, [user, serverCart, guestCart, currency, locale]);

    const addToCart = useCallback(async (product: CardProduct, quantity = 1) => {
        const productId = String(product.id);

        if (user) {
            const updated = await cartApi.addToCart(productId, quantity);
            await mutateCart(updated, { revalidate: false });
        } else {
            setGuestCart(prev => {
                const existing = prev.find(item => item.product.id === productId);

                if (existing) {
                    return prev.map(item =>
                        item.product.id === productId
                            ? { ...item, quantity: item.quantity + quantity }
                            : item
                    );
                }

                return [...prev, { product: toGuestProduct(product), quantity }];
            });
        }

        setIsCartOpen(true);
    }, [user, mutateCart]);

    const removeFromCart = useCallback(async (id: string) => {
        if (user) {
            const updated = await cartApi.removeCartItem(id);
            await mutateCart(updated, { revalidate: false });
        } else {
            setGuestCart(prev => prev.filter(item => item.product.id !== id));
        }
    }, [user, mutateCart]);

    const updateQuantity = useCallback(async (id: string, delta: number) => {
        const item = displayCart.find(entry => entry.id === id);
        if (!item) return;

        const newQuantity = Math.max(1, item.quantity + delta);

        if (user) {
            const updated = await cartApi.updateCartItem(id, newQuantity);
            await mutateCart(updated, { revalidate: false });
        } else {
            setGuestCart(prev =>
                prev.map(entry =>
                    entry.product.id === id ? { ...entry, quantity: newQuantity } : entry
                )
            );
        }
    }, [user, displayCart, mutateCart]);

    const totalPrice = useMemo(
        () =>
            Math.round(
                displayCart.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100
            ) / 100,
        [displayCart]
    );

    const isLoading = authLoading || cartLoading;
    const value = useMemo(
        () => ({ cart: displayCart, addToCart, removeFromCart, updateQuantity, isCartOpen, setIsCartOpen, totalPrice, isLoading }),
        [displayCart, addToCart, removeFromCart, updateQuantity, isCartOpen, totalPrice, isLoading]
    );

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error("useCart must be used within CartProvider");
    return context;
};
