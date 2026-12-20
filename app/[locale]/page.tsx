import { MessagesScope } from "@/lib/i18n/scope";
import Advantages from "@/components/Advantages"
import FeaturedCollection from "@/components/FeaturedCollection"
import HeroSlider from "@/components/HeroSlider"
import OurHistory from "@/components/OurHistory"
import { getFeaturedProducts } from "@/lib/api/products"
import { getCategories } from "@/lib/api/categories"
import { toCardProduct } from "@/lib/products/card"
import type { CardProduct } from "@/lib/api/types"
import { SITE_URL, absoluteUrl, getI18n, type LocaleParams } from "@/lib/i18n/server"

export default async function Home({ params }: { params: LocaleParams }) {
  const { locale, t } = await getI18n(params);
  const slides = [
    {
      id: 1,
      src: "/images/slide3.jpg",
      alt: t.home.slides.collection.alt,
      title: t.home.slides.collection.title,
      subtitle: t.home.slides.collection.subtitle,
      buttonText: t.home.slides.collection.button,
      buttonLink: "/shop",
      isButtonPresent: true,
    },
    {
      id: 2,
      src: "/images/slide2.jpg",
      alt: t.home.slides.wool.alt,
      title: t.home.slides.wool.title,
      subtitle: t.home.slides.wool.subtitle,
      buttonText: t.home.slides.wool.button,
      buttonLink: "/care",
      isButtonPresent: true,
    },
  ];
  let products: CardProduct[] = [];
  let categories: Awaited<ReturnType<typeof getCategories>> = [];

  try {
    const [featured, allCategories] = await Promise.all([
      getFeaturedProducts(),
      getCategories(),
    ]);
    products = featured.map(toCardProduct);
    categories = allCategories;
  } catch {
    products = [];
  }

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Ole Knitwear",
    "url": absoluteUrl(locale, "/"),
    "logo": `${SITE_URL}/images/logo.png`,
    "description": t.home.organizationDescription,
    "foundingDate": "2023",
    "areaServed": ["UA", "PL", "US", "EU"],
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "UA",
    },
    "sameAs": [
      "https://instagram.com/ole.knitwear",
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "email": "ole.knitting@gmail.com",
      "url": absoluteUrl(locale, "/contact-us"),
    },
  };

  const webSiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Ole Knitwear",
    "url": absoluteUrl(locale, "/"),
    "inLanguage": locale,
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${absoluteUrl(locale, "/shop")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <MessagesScope locale={locale} namespaces={["home"]}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />
      <h1 className="sr-only">{t.home.srTitle}</h1>
      <HeroSlider slides={slides} />
      <FeaturedCollection products={products} categories={categories} />
      <OurHistory copy={t.home.story} />
      <Advantages items={t.home.advantages} />
    </MessagesScope>
  )
}