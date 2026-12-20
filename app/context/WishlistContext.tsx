"use client";

import React, { createContext, useContext, useCallback, useMemo } from 'react';
import useSWR from 'swr';
import { useAuth } from './AuthContext';
import * as wishlistApi from '@/lib/api/wishlist';
import { useRouter } from "@/lib/i18n/navigation";

interface WishlistContextType {
    wishlistItems: wishlistApi.WishlistItemResponse[];
    isInWishlist: (productId: string) => boolean;
    toggleWishlist: (productId: string) => Promise<void>;
    isLoading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
    const { user, isLoading: authLoading } = useAuth();
    const router = useRouter();

    const { data: wishlistData, isLoading: wishlistLoading, mutate: mutateWishlist } = useSWR(
        user ? wishlistApi.SWR_KEY_WISHLIST : null,
        wishlistApi.getWishlist
    );

    const wishlistItems = useMemo(() => {
        if (!user || !wishlistData) return [];
        return wishlistData.items || [];
    }, [user, wishlistData]);

    const wishlistIds = useMemo(
        () => new Set(wishlistItems.map(item => String(item.product_id))),
        [wishlistItems]
    );

    const isInWishlist = useCallback(
        (productId: string) => wishlistIds.has(String(productId)),
        [wishlistIds]
    );

    const toggleWishlist = useCallback(async (productId: string) => {
        if (!user) {
            router.push('/login');
            return;
        }

        try {
            const wishlist = await wishlistApi.toggleWishlist(productId);
            await mutateWishlist(wishlist, { revalidate: false });
        } catch (e) {
            console.error("Failed to toggle wishlist", e);
        }
    }, [user, router, mutateWishlist]);

    const isLoading = authLoading || wishlistLoading;
    const value = useMemo(
        () => ({ wishlistItems, isInWishlist, toggleWishlist, isLoading }),
        [wishlistItems, isInWishlist, toggleWishlist, isLoading]
    );

    return (
        <WishlistContext.Provider value={value}>
            {children}
        </WishlistContext.Provider>
    );
}

export const useWishlist = () => {
    const context = useContext(WishlistContext);
    if (!context) throw new Error("useWishlist must be used within WishlistProvider");
    return context;
};
