import { getAllProducts } from "@/lib/api/products";
import { sortedImageUrls } from "@/lib/products/card";
import { getCategories } from "@/lib/api/categories";
import { LOCALES, SITE_URL, absoluteSiteUrl } from "@/lib/i18n/config";
import type { MetadataRoute } from "next";

export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];
type PageSpec = Omit<Entry, "url" | "alternates"> & { path: string };

function localizedEntries({ path, ...rest }: PageSpec): MetadataRoute.Sitemap {
    const languages = {
        ...Object.fromEntries(LOCALES.map((locale) => [locale, absoluteSiteUrl(locale, path)])),
        "x-default": absoluteSiteUrl("en", path),
    };
    return LOCALES.map((locale) => ({
        ...rest,
        url: absoluteSiteUrl(locale, path),
        alternates: { languages },
    }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    let productPages: PageSpec[] = [];
    let categoryPages: PageSpec[] = [];
    let latestProductUpdate = new Date();

    try {
        const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);

        if (products.length > 0) {
            latestProductUpdate = new Date(
                Math.max(...products.map(p => new Date(p.updated_at).getTime()))
            );
        }

        productPages = products.map((product) => ({
            path: `/shop/${product.slug}`,
            lastModified: new Date(product.updated_at),
            changeFrequency: "weekly" as const,
            priority: 0.8,
            images: sortedImageUrls(product).map(url => url.startsWith("http") ? url : `${SITE_URL}${url}`),
        }));

        categoryPages = categories.map((category) => {
            const categoryProducts = products.filter(
                p => String(p.category_id) === String(category.id)
            );
            const lastModified = categoryProducts.length > 0
                ? new Date(Math.max(...categoryProducts.map(p => new Date(p.updated_at).getTime())))
                : new Date();

            return {
                path: `/shop/category/${category.slug}`,
                lastModified,
                changeFrequency: "weekly" as const,
                priority: 0.7,
            };
        });
    } catch {
        productPages = [];
        categoryPages = [];
    }

    const pages: PageSpec[] = [
        { path: "/", lastModified: latestProductUpdate, changeFrequency: "weekly", priority: 1 },
        { path: "/shop", lastModified: latestProductUpdate, changeFrequency: "daily", priority: 0.9 },
        ...categoryPages,
        ...productPages,
        { path: "/care", lastModified: new Date("2025-01-01"), changeFrequency: "yearly", priority: 0.6 },
        { path: "/shipping-and-delivery", lastModified: new Date("2025-01-01"), changeFrequency: "yearly", priority: 0.6 },
        { path: "/contact-us", lastModified: new Date("2025-01-01"), changeFrequency: "yearly", priority: 0.5 },
    ];

    return pages.flatMap(localizedEntries);
}
