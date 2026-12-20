"use client";

import { useState, useEffect } from "react";
import { useCart } from "@/app/context/CartContext";
import { useWishlist } from "@/app/context/WishlistContext";
import { useCurrency } from "@/app/context/CurrencyContext";
import { Heart, Minus, Plus } from "lucide-react";
import ProductGallery from "@/components/products/ProductGallery";
import ProductCard from "@/components/products/ProductCard";
import RecentlyViewed from "@/components/products/RecentlyViewed";
import Breadcrumbs from "@/components/Breadcrumbs";
import type { ApiProduct, ApiCategory, CardProduct } from "@/lib/api/types";
import { toCardProduct } from "@/lib/products/card";
import { rememberViewed } from "@/lib/products/recently-viewed";
import { useI18n } from "@/lib/i18n/client";
import { localizeProduct, localizedText } from "@/lib/i18n/content";

interface ProductClientProps {
  product: ApiProduct;
  category?: ApiCategory;
  images: string[];
  relatedProducts?: CardProduct[];
  categories?: ApiCategory[];
}

export default function ProductClient({ product, category, images, relatedProducts, categories }: ProductClientProps) {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist, isLoading: isWishlistLoading } = useWishlist();
  const { getPrice, formatPrice } = useCurrency();
  const { locale, t } = useI18n();
  const p = t.shop.product;
  const view = localizeProduct(product, locale);
  const categoryName = category ? localizedText(category, "name", locale) : "";

  const priceInfo = getPrice(product);
  const inWishlist = isInWishlist(String(product.id));

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  useEffect(() => {
    rememberViewed(toCardProduct(product));
  }, [product]);

  return (
    <>
      <div className="container mx-auto px-4">
        <Breadcrumbs
          items={[
            { label: t.common.nav.shop, href: "/shop" },
            ...(category ? [{ label: categoryName, href: `/shop/category/${category.slug}` }] : []),
            { label: view.name }
          ]}
          className="mb-8"
        />

        <div className="flex flex-col lg:flex-row gap-12 xl:gap-24">

          <div className="flex-1 space-y-4">
            <ProductGallery images={images} name={view.name} />
          </div>

          <div className="lg:w-[400px]">
            <div className="lg:sticky lg:top-32 space-y-8">

              <header className="space-y-4">
                <h1 className="text-4xl md:text-5xl font-serif text-stone-900 leading-tight">
                  {view.name}
                </h1>
                <div className="flex items-center gap-3">
                  {priceInfo.salePrice ? (
                    <>
                      <p className="text-2xl font-light text-red-500">
                        {formatPrice(priceInfo.salePrice)}
                      </p>
                      <p className="text-lg font-light text-stone-400 line-through">
                        {formatPrice(priceInfo.price)}
                      </p>
                    </>
                  ) : (
                    <p className="text-2xl font-light text-stone-600">
                      {formatPrice(priceInfo.price)}
                    </p>
                  )}
                </div>
              </header>

              {view.description && (
                <p className="text-stone-500 text-sm leading-relaxed">
                  {view.description}
                </p>
              )}

              <div className="flex gap-4">
                <div className="flex items-center border border-stone-200 px-4">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2" aria-label={p.decrease}><Minus size={14} /></button>
                  <span className="w-8 text-center text-sm">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="p-2" aria-label={p.increase}><Plus size={14} /></button>
                </div>
                <button onClick={handleAddToCart} className="flex-1 bg-brand text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:brightness-110 transition-all active:scale-95 shadow-lg">
                  {p.addToBag}
                </button>
                <button
                  onClick={() => toggleWishlist(String(product.id))}
                  disabled={isWishlistLoading}
                  aria-label={inWishlist ? p.removeFromWishlist : p.addToWishlist}
                  aria-pressed={inWishlist}
                  className={`p-4 border hover:bg-stone-50 transition-colors disabled:opacity-50 hover:cursor-pointer ${inWishlist ? "border-red-200 bg-red-50/50" : "border-stone-200"
                    }`}
                >
                  <Heart size={20} className={`transition-colors ${inWishlist ? 'text-red-500 fill-red-500' : 'text-stone-400'}`} />
                </button>
              </div>

              <div className="border-t border-stone-100 pt-6 space-y-4 pb-4">
                <div className="h-[1px] bg-stone-100" />
                {view.metadata && Object.keys(view.metadata).length > 0 && (
                  <div className="mt-8 space-y-4">
                    {Object.entries(view.metadata).map(([key, value]) => (
                      <details key={key} className="group cursor-pointer">
                        <summary className="flex justify-between items-center list-none text-[10px] font-bold uppercase tracking-widest">
                          {key}
                          <Plus
                            size={12}
                            className="group-open:rotate-45 transition-transform"
                          />
                        </summary>

                        <p className="mt-4 text-sm text-stone-500 leading-relaxed">
                          {value}
                        </p>
                      </details>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="py-12 md:py-20 border-t border-stone-100 overflow-hidden">
          <div className="container mx-auto px-4">
            <h2 className="text-[10px] uppercase tracking-[0.3em] font-bold text-stone-400 mb-8 md:mb-12 text-center">
              {p.youMayAlsoLike}
            </h2>
            <div className="flex md:grid md:grid-cols-4 gap-6 overflow-x-auto pb-4 md:pb-0 scrollbar-hide snap-x snap-mandatory">
              {relatedProducts.map((p) => (
                <div key={p.id} className="min-w-[200px] w-[70%] md:w-auto snap-start">
                  <ProductCard product={p} categories={categories} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <RecentlyViewed currentProductSlug={product.slug} categories={categories} />
    </>
  );
}
