"use client";
import type { ApiCategory } from "@/lib/api/types";
import { useRecentlyViewed } from "@/lib/products/recently-viewed";
import ProductCard from "./ProductCard";
import { useI18n } from "@/lib/i18n/client";

interface RecentlyViewedProps {
    currentProductSlug?: string;
    categories?: ApiCategory[];
}

export default function RecentlyViewed({ currentProductSlug, categories }: RecentlyViewedProps) {
    const { t } = useI18n();
    const viewedProducts = useRecentlyViewed()
        .filter((product) => product.slug !== currentProductSlug)
        .slice(0, 4);

    if (viewedProducts.length === 0) return null;

    return (
        <section className="py-12 md:py-20 border-t border-stone-100 overflow-hidden">
            <div className="container mx-auto px-4">
                <h2 className="text-[10px] uppercase tracking-[0.3em] font-bold text-stone-400 mb-8 md:mb-12 text-center">
                    {t.shop.product.recentlyViewed}
                </h2>

                <div className="flex md:grid md:grid-cols-4 gap-6 overflow-x-auto pb-4 md:pb-0 scrollbar-hide snap-x snap-mandatory">
                    {viewedProducts.map((product) => (
                        <div key={product.id} className="min-w-[200px] w-[70%] md:w-auto snap-start">
                            <ProductCard product={product} categories={categories} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
