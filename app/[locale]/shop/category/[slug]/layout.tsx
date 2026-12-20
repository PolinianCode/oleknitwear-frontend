import type { Metadata } from "next";
import { getCategories } from "@/lib/api/categories";
import { localizeCategory } from "@/lib/i18n/content";
import { absoluteUrl, assertLocale, i18nFor, localeAlternates, ogLocale } from "@/lib/i18n/server";

type Props = {
    params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const [categories, { locale: rawLocale, slug }] = await Promise.all([getCategories(), params]);
    const { locale, t, fill } = i18nFor(assertLocale(rawLocale));
    const seo = t.shop.seo;
    const found = categories.find(c => c.slug === slug);

    if (!found) {
        return {
            title: seo.categoryNotFound,
            robots: { index: false, follow: true },
        };
    }

    const category = localizeCategory(found, locale);
    const path = `/shop/category/${category.slug}`;
    const title = fill(seo.categoryTitle, { name: category.name });
    const description = category.description || fill(seo.categoryDescription, { name: category.name.toLowerCase() });

    return {
        title,
        description,
        alternates: localeAlternates(locale, path),
        openGraph: {
            ...ogLocale(locale),
            title: `${title} | Ole Knitwear`,
            description,
            url: absoluteUrl(locale, path),
            type: "website",
            images: [{
                url: "/og-image.png",
                width: 1200,
                height: 630,
                alt: fill(seo.categoryOgAlt, { name: category.name }),
            }],
        },
        twitter: {
            card: "summary_large_image",
            title: `${title} | Ole Knitwear`,
            description,
            images: ["/og-image.png"],
        },
    };
}

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
