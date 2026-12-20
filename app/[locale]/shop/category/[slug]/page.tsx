import Breadcrumbs from "@/components/Breadcrumbs";
import ShopClient from "../../ShopClient";
import { loadListing, itemListElements, type ListingSearchParams } from "../../listing";
import { absoluteUrl, assertLocale, i18nFor } from "@/lib/i18n/server";

export const dynamicParams = true;

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Omit<ListingSearchParams, "cat">>;
}) {
  const [{ locale: rawLocale, slug }, sp] = await Promise.all([params, searchParams]);
  const { locale, t, fill } = i18nFor(assertLocale(rawLocale));
  const { categories, category, page, meta, products, filters } = await loadListing(locale, slug, sp);
  const seo = t.shop.seo;
  const listing = t.shop.listing;

  const itemListJsonLd = category ? {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": fill(seo.categoryCollectionName, { name: category.name }),
    "url": absoluteUrl(locale, `/shop/category/${category.slug}`),
    "description": category.description || fill(seo.categoryJsonLdDescription, { name: category.name.toLowerCase() }),
    "inLanguage": locale,
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": meta.total,
      "itemListElement": itemListElements(locale, page, products),
    },
  } : null;

  const heading = category?.name || t.common.nav.shop;
  const description = category?.description || (category ? fill(listing.categoryIntro, { name: category.name.toLowerCase() }) : undefined);

  return (
    <main className="bg-stone-50 min-h-screen pt-32 pb-20">
      <div className="container mx-auto px-4">
        {itemListJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
          />
        )}
        <Breadcrumbs
          className="mb-6"
          items={[
            { label: t.common.nav.shop, href: "/shop" },
            { label: heading },
          ]}
        />
        <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-4">
          {heading} <span className="italic">{listing.categoryEmphasis}</span>
        </h1>
        {description && (
          <p className="text-stone-500 font-sans text-sm leading-relaxed max-w-2xl mb-12">
            {description}
          </p>
        )}
        <ShopClient
          products={products}
          categories={categories}
          meta={meta}
          currentFilters={{ category: slug, ...filters }}
        />
      </div>
    </main>
  );
}
