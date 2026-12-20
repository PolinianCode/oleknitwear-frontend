import type { ApiProduct, CardProduct } from "@/lib/api/types";

const CARD_IMAGE_COUNT = 2;

export function toCardProduct(product: ApiProduct | CardProduct): CardProduct {
    return {
        id: product.id,
        name: product.name,
        name_pl: product.name_pl ?? null,
        name_uk: product.name_uk ?? null,
        slug: product.slug,
        category_id: product.category_id,
        featured: product.featured,
        is_new: product.is_new,
        is_sale: product.is_sale,
        is_in_stock: product.is_in_stock,
        is_pre_order: product.is_pre_order,
        price_uah: product.price_uah,
        price_pln: product.price_pln,
        price_eur: product.price_eur,
        price_usd: product.price_usd,
        sale_price_uah: product.sale_price_uah ?? null,
        sale_price_pln: product.sale_price_pln ?? null,
        sale_price_eur: product.sale_price_eur ?? null,
        sale_price_usd: product.sale_price_usd ?? null,
        product_images: [...(product.product_images ?? [])]
            .sort((a, b) => a.sort_order - b.sort_order)
            .slice(0, CARD_IMAGE_COUNT)
            .map(({ url, sort_order }) => ({ url, sort_order })),
    };
}

export function sortedImageUrls(product: Pick<ApiProduct, "product_images">): string[] {
    return [...(product.product_images ?? [])]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((image) => image.url);
}
