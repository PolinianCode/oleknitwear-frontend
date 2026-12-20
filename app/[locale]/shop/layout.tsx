import type { Metadata } from "next";
import { MessagesScope } from "@/lib/i18n/scope";
import { absoluteUrl, getI18n, localeAlternates, ogLocale, type LocaleParams } from "@/lib/i18n/server";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
    const { locale, t } = await getI18n(params);
    const seo = t.shop.seo;

    return {
        title: seo.title,
        description: seo.description,
        keywords: seo.keywords,
        alternates: localeAlternates(locale, "/shop"),
        openGraph: {
            ...ogLocale(locale),
            title: `${seo.title} | Ole Knitwear`,
            description: seo.ogDescription,
            url: absoluteUrl(locale, "/shop"),
            type: "website",
            images: [{
                url: "/og-image.png",
                width: 1200,
                height: 630,
                alt: seo.ogImageAlt,
            }],
        },
        twitter: {
            card: "summary_large_image",
            title: `${seo.title} | Ole Knitwear`,
            description: seo.twitterDescription,
            images: ["/og-image.png"],
        },
    };
}

export default async function ShopLayout({ children, params }: { children: React.ReactNode; params: LocaleParams }) {
  const { locale } = await getI18n(params);
  return <MessagesScope locale={locale} namespaces={["shop"]}>{children}</MessagesScope>;
}
