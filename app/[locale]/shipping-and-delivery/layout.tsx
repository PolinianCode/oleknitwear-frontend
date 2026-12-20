import type { Metadata } from "next";
import { absoluteUrl, getI18n, localeAlternates, ogLocale, type LocaleParams } from "@/lib/i18n/server";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
    const { locale, t } = await getI18n(params);
    const seo = t.info.shipping.seo;
    const socialTitle = `${seo.title} | Ole Knitwear`;

    return {
        title: seo.title,
        description: seo.description,
        keywords: seo.keywords,
        alternates: localeAlternates(locale, "/shipping-and-delivery"),
        openGraph: {
            ...ogLocale(locale),
            title: socialTitle,
            description: seo.ogDescription,
            url: absoluteUrl(locale, "/shipping-and-delivery"),
            type: "website",
            images: [{ url: "/og-image.png", width: 1200, height: 630, alt: seo.imageAlt }],
        },
        twitter: {
            card: "summary_large_image",
            title: socialTitle,
            description: seo.description,
            images: ["/og-image.png"],
        },
    };
}

export default function ShippingAndDeliveryLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
