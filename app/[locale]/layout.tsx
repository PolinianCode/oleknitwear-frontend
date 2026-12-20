import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "../globals.css";

import Header from "@/components/Header"
import Footer from "@/components/Footer"
import FreeDelivery from "@/components/FreeDelivery";
import PageTransition from "@/components/PageTransition";
import { CartProvider } from "@/app/context/CartContext";
import { AuthProvider } from "@/app/context/AuthContext";
import { WishlistProvider } from "@/app/context/WishlistContext";
import { CurrencyProvider } from "@/app/context/CurrencyContext";
import { SWRProvider } from "@/app/context/SWRProvider";
import SideCart from "@/components/Cart/SideCart";
import { getCategories } from "@/lib/api/categories";
import type { ApiCategory } from "@/lib/api/types";
import { I18nProvider } from "@/lib/i18n/client";
import { getClientMessages } from "@/lib/i18n/messages";
import { LOCALES, LOCALE_DEFAULT_CURRENCY } from "@/lib/i18n/config";
import { getI18n, localeAlternates, ogLocale, SITE_URL, type LocaleParams } from "@/lib/i18n/server";
import { localizeCategory } from "@/lib/i18n/content";

const inter = Inter({
  subsets: ["cyrillic", "latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["cyrillic", "latin"],
  variable: "--font-serif",
});

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  const site = t.meta.site;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: site.title,
      template: "%s | Ole Knitwear",
    },
    description: site.description,
    keywords: site.keywords,
    authors: [{ name: "Ole Knitwear" }],
    creator: "Ole Knitwear",
    publisher: "Ole Knitwear",
    alternates: localeAlternates(locale, "/"),
    manifest: "/site.webmanifest",
    icons: {
      icon: [
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon.ico", sizes: "any" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
    openGraph: {
      type: "website",
      ...ogLocale(locale),
      url: `${SITE_URL}/${locale}`,
      siteName: "Ole Knitwear",
      title: site.title,
      description: site.description,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: site.ogImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: site.title,
      description: site.description,
      images: ["/og-image.png"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: LocaleParams }) {
  const { locale } = await getI18n(params);
  let categories: ApiCategory[] = [];

  try {
    categories = (await getCategories()).map((category) => localizeCategory(category, locale));
  } catch {
    categories = [];
  }

  return (
    <html lang={locale} className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased bg-stone-50 text-stone-900">
        <I18nProvider locale={locale} messages={getClientMessages(locale)}>
          <SWRProvider>
            <AuthProvider>
              <CurrencyProvider defaultCurrency={LOCALE_DEFAULT_CURRENCY[locale]}>
                <WishlistProvider>
                  <CartProvider>
                    <FreeDelivery />
                    <Header categories={categories} />
                    <SideCart />
                    <main>
                      <PageTransition>
                        {children}
                      </PageTransition>
                    </main>
                    <Footer />
                  </CartProvider>
                </WishlistProvider>
              </CurrencyProvider>
            </AuthProvider>
          </SWRProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
