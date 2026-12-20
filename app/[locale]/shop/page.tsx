import Breadcrumbs from "@/components/Breadcrumbs";
import ShopClient from "./ShopClient";
import { loadListing, itemListElements, type ListingSearchParams } from "./listing";
import { absoluteUrl, getI18n, type LocaleParams } from "@/lib/i18n/server";

export default async function ShopPage({ params: routeParams, searchParams }: { params: LocaleParams; searchParams: Promise<ListingSearchParams> }) {
  const [{ locale, t }, params] = await Promise.all([getI18n(routeParams), searchParams]);
  const { categories, page, meta, products, filters } = await loadListing(locale, params.cat, params);

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": t.shop.seo.collectionName,
    "url": absoluteUrl(locale, "/shop"),
    "numberOfItems": meta.total,
    "itemListElement": itemListElements(locale, page, products),
  };

  return (
    <main className="bg-stone-50 min-h-screen pt-32 pb-20">
      <div className="container mx-auto px-4">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
        <Breadcrumbs className="mb-6" />
        <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-4">{t.shop.listing.titleStart} <span className="italic">{t.shop.listing.titleEmphasis}</span></h1>
        <p className="text-stone-500 font-sans text-sm leading-relaxed max-w-2xl mb-12">
          {t.shop.listing.intro}
        </p>
        <ShopClient
          products={products}
          categories={categories}
          meta={meta}
          currentFilters={{ category: params.cat || "all", ...filters }}
        />
      </div>
    </main>
  );
}
