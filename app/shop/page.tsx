import Breadcrumbs from "@/components/Breadcrumbs";
import ShopClient from "./ShopClient";
import { loadListing, itemListElements, type ListingSearchParams } from "./listing";

const siteUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://ole-knitwear.com";

export default async function ShopPage({ searchParams }: { searchParams: Promise<ListingSearchParams> }) {
  const params = await searchParams;
  const { categories, page, meta, products, filters } = await loadListing(params.cat, params);

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Ole Knitwear Collection",
    "url": `${siteUrl}/shop`,
    "numberOfItems": meta.total,
    "itemListElement": itemListElements(siteUrl, page, products),
  };

  return (
    <main className="bg-stone-50 min-h-screen pt-32 pb-20">
      <div className="container mx-auto px-4">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
        <Breadcrumbs className="mb-6" />
        <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-4">The <span className="italic">Shop</span></h1>
        <p className="text-stone-500 font-sans text-sm leading-relaxed max-w-2xl mb-12">
          Discover our collection of handcrafted luxury knitwear. Each piece is hand-knitted from premium Italian wool in our family workshop in Ukraine. Free worldwide shipping on every order.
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
