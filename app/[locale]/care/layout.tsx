import type { Metadata } from "next";
import { absoluteUrl, getI18n, localeAlternates, ogLocale, type LocaleParams } from "@/lib/i18n/server";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
    const { locale, t } = await getI18n(params);
    const seo = t.info.care.seo;
    const socialTitle = `${seo.title} | Ole Knitwear`;

    return {
        title: seo.title,
        description: seo.description,
        keywords: seo.keywords,
        alternates: localeAlternates(locale, "/care"),
        openGraph: {
            ...ogLocale(locale),
            title: socialTitle,
            description: seo.ogDescription,
            url: absoluteUrl(locale, "/care"),
            type: "article",
            images: [{ url: "/og-image.png", width: 1200, height: 630, alt: seo.imageAlt }],
        },
        twitter: {
            card: "summary_large_image",
            title: socialTitle,
            description: seo.ogDescription,
            images: ["/og-image.png"],
        },
    };
}

export default function CareLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
