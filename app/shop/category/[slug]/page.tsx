import Breadcrumbs from "@/components/Breadcrumbs";
import ShopClient from "../../ShopClient";
import { loadListing, itemListElements, type ListingSearchParams } from "../../listing";

const siteUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://ole-knitwear.com";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Omit<ListingSearchParams, "cat">>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const { categories, category, page, meta, products, filters } = await loadListing(slug, sp);

  const itemListJsonLd = category ? {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": `${category.name} — Ole Knitwear`,
    "url": `${siteUrl}/shop/category/${category.slug}`,
    "description": category.description || `Browse our handcrafted ${category.name.toLowerCase()} collection.`,
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": meta.total,
      "itemListElement": itemListElements(siteUrl, page, products),
    },
  } : null;

  const heading = category?.name || "Shop";
  const description = category?.description || (category ? `Explore our collection of handcrafted ${category.name.toLowerCase()}. Each piece is hand-knitted from premium wool in our family workshop in Ukraine.` : undefined);

  return (
    <main className="bg-stone-50 min-h-screen pt-32 pb-20">
      <div className="container mx-auto px-4">
        {itemListJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
          />
        )}
        <Breadcrumbs className="mb-6" />
        <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-4">
          {heading} <span className="italic">Collection</span>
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
