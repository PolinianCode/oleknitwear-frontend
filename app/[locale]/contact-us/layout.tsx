import type { Metadata } from "next";
import { MessagesScope } from "@/lib/i18n/scope";
import { absoluteUrl, getI18n, localeAlternates, ogLocale, SITE_URL, type LocaleParams } from "@/lib/i18n/server";

const PATH = "/contact-us";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
    const { locale, t } = await getI18n(params);
    const seo = t.contact.seo;
    const title = `${seo.title} | Ole Knitwear`;

    return {
        title: seo.title,
        description: seo.description,
        keywords: seo.keywords,
        alternates: localeAlternates(locale, PATH),
        openGraph: {
            title,
            description: seo.description,
            url: absoluteUrl(locale, PATH),
            type: "website",
            ...ogLocale(locale),
            images: [{
                url: "/og-image.png",
                width: 1200,
                height: 630,
                alt: seo.ogImageAlt,
            }],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description: seo.twitterDescription,
            images: ["/og-image.png"],
        },
    };
}

export default async function ContactUsLayout({ children, params }: { children: React.ReactNode; params: LocaleParams }) {
    const { locale, t } = await getI18n(params);

    const contactPageJsonLd = {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        "name": t.contact.seo.pageName,
        "url": absoluteUrl(locale, PATH),
        "inLanguage": locale,
        "mainEntity": {
            "@type": "Organization",
            "name": "Ole Knitwear",
            "email": "ole.knitting@gmail.com",
            "url": SITE_URL,
        },
    };

    return (
        <MessagesScope locale={locale} namespaces={["contact"]}>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageJsonLd) }}
            />
            {children}
        </MessagesScope>
    );
}
