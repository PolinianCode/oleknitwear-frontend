import type { Metadata } from "next";
import { getProductBySlug } from "@/lib/api/products";
import { getCategories } from "@/lib/api/categories";
import { sortedImageUrls } from "@/lib/products/card";
import { localizeProduct, localizedText } from "@/lib/i18n/content";
import { SITE_URL, absoluteUrl, assertLocale, i18nFor, localeAlternates, ogLocale } from "@/lib/i18n/server";

type Props = {
    params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale: rawLocale, slug } = await params;
    const { locale, t, fill } = i18nFor(assertLocale(rawLocale));
    const seo = t.shop.seo;

    try {
        const [rawProduct, categories] = await Promise.all([
            getProductBySlug(slug),
            getCategories(),
        ]);

        if (!rawProduct) {
            return {
                title: seo.productNotFound,
                description: seo.productNotFoundDescription,
                robots: { index: false, follow: true },
            };
        }

        const product = localizeProduct(rawProduct, locale);
        const path = `/shop/${product.slug}`;
        const productImages = sortedImageUrls(product)
            .map(url => url.startsWith("http") ? url : `${SITE_URL}${url}`);

        const category = categories.find(c => String(c.id) === String(product.category_id));
        const categoryName = category ? localizedText(category, "name", locale) : "";
        const description = product.description || fill(seo.productDescription, { name: product.name });

        const isOnSale = product.is_sale && product.sale_price_usd;
        const price = isOnSale ? product.sale_price_usd : product.price_usd;

        return {
            title: product.name,
            description,
            keywords: [
                product.name,
                categoryName.toLowerCase(),
                ...seo.productKeywords,
                "Ole Knitwear",
            ].filter(Boolean),
            alternates: localeAlternates(locale, path),
            openGraph: {
                ...ogLocale(locale),
                title: `${product.name} | Ole Knitwear`,
                description,
                url: absoluteUrl(locale, path),
                type: "article",
                images: productImages.map((img, index) => ({
                    url: img,
                    width: 800,
                    height: 1000,
                    alt: index === 0 ? product.name : fill(seo.productImageAlt, { name: product.name, index: index + 1 }),
                })),
                siteName: "Ole Knitwear",
            },
            twitter: {
                card: "summary_large_image",
                title: `${product.name} | Ole Knitwear`,
                description,
                images: productImages[0] ? [productImages[0]] : [],
            },
            other: {
                "product:price:amount": String(price ?? 0),
                "product:price:currency": "USD",
                "product:availability": product.is_in_stock ? "in stock" : product.is_pre_order ? "preorder" : "out of stock",
                "product:brand": "Ole Knitwear",
                "product:condition": "new",
            },
        };
    } catch {
        return {
            title: seo.productFallbackTitle,
            description: seo.productFallbackDescription,
        };
    }
}

export default function ProductLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
