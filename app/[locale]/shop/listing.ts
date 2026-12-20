import { getProducts } from "@/lib/api/products";
import { getCategories } from "@/lib/api/categories";
import { toCardProduct } from "@/lib/products/card";
import { localizeCategory, localizedText } from "@/lib/i18n/content";
import { absoluteSiteUrl, type Locale } from "@/lib/i18n/config";

export const SHOP_PAGE_SIZE = 10;

export interface ListingSearchParams {
  cat?: string;
  page?: string;
  is_new?: string;
  is_sale?: string;
  is_in_stock?: string;
  is_pre_order?: string;
}

export async function loadListing(locale: Locale, categorySlug: string | undefined, params: ListingSearchParams) {
  const categories = (await getCategories()).map((c) => localizeCategory(c, locale));

  const page = Math.max(1, Number(params.page) || 1);
  const isNew = params.is_new === "true";
  const isSale = params.is_sale === "true";
  const isInStock = params.is_in_stock === "true";
  const isPreOrder = params.is_pre_order === "true";

  const category = categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined;

  const { data, meta } = await getProducts({
    page,
    limit: SHOP_PAGE_SIZE,
    categoryId: category ? Number(category.id) : undefined,
    isNew: isNew || undefined,
    isSale: isSale || undefined,
    isInStock: isInStock || undefined,
    isPreOrder: isPreOrder || undefined,
  });

  return {
    categories,
    category,
    page,
    meta,
    products: data.map(toCardProduct),
    filters: { isNew, isSale, isInStock, isPreOrder },
  };
}

export function itemListElements(locale: Locale, page: number, products: { slug: string; name: string }[]) {
  return products.map((product, index) => ({
    "@type": "ListItem",
    "position": (page - 1) * SHOP_PAGE_SIZE + index + 1,
    "url": absoluteSiteUrl(locale, `/shop/${product.slug}`),
    "name": localizedText(product, "name", locale),
  }));
}
