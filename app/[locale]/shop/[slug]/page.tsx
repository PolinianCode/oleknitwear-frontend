import { getAllProducts, getProducts, getProductBySlug } from "@/lib/api/products";
import { sortedImageUrls, toCardProduct } from "@/lib/products/card";
import { getCategories } from "@/lib/api/categories";
import { notFound } from "next/navigation";
import ProductClient from "./ProductClient";
import type { ApiProduct, CardProduct } from "@/lib/api/types";
import { localizeProduct, localizedText } from "@/lib/i18n/content";
import { SITE_URL, absoluteUrl, assertLocale, i18nFor } from "@/lib/i18n/server";

export async function generateStaticParams() {
  try {
    const products = await getAllProducts();
    return products.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export const revalidate = 3600;
export const dynamicParams = true;

export default async function ProductPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const resolvedParams = await params;
  const { locale, t, fill } = i18nFor(assertLocale(resolvedParams.locale));

  let product: ApiProduct;
  try {
    product = await getProductBySlug(resolvedParams.slug);
  } catch {
    notFound();
  }

  const categories = await getCategories();
  const category = categories.find(c => String(c.id) === String(product.category_id));
  const localized = localizeProduct(product, locale);
  const enMetadata = product.metadata ?? {};
  const material = localized.metadata?.material ?? enMetadata.material;
  const color = localized.metadata?.color ?? enMetadata.color;

  const images = sortedImageUrls(product);

  const isOnSale = product.is_sale && product.sale_price_usd;
  const price = product.price_usd ?? 0;
  const salePrice = isOnSale ? product.sale_price_usd : null;

  let relatedProducts: CardProduct[] = [];
  if (product.category_id) {
    try {
      const { data: categoryProducts } = await getProducts({ categoryId: product.category_id, limit: 10 });
      relatedProducts = categoryProducts
        .filter(p => p.slug !== product.slug)
        .slice(0, 4)
        .map(toCardProduct);
    } catch {
      relatedProducts = [];
    }
  }

  const availability = product.is_pre_order
    ? "https://schema.org/PreOrder"
    : product.is_in_stock
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": localized.name,
    "image": images.map(img => img.startsWith("http") ? img : `${SITE_URL}${img}`),
    "description": localized.description || fill(t.shop.seo.productJsonLdDescription, { name: localized.name }),
    "inLanguage": locale,
    "sku": product.slug,
    "brand": {
      "@type": "Brand",
      "name": "Ole Knitwear",
      "url": absoluteUrl(locale, "/"),
    },
    "category": category ? localizedText(category, "name", locale) : undefined,
    ...(material && { "material": material }),
    ...(color && { "color": color }),
    "offers": {
      "@type": "Offer",
      "url": absoluteUrl(locale, `/shop/${product.slug}`),
      "priceCurrency": "USD",
      "price": salePrice ?? price,
      "availability": availability,
      "itemCondition": "https://schema.org/NewCondition",
      "seller": {
        "@type": "Organization",
        "name": "Ole Knitwear",
      },
      "shippingDetails": {
        "@type": "OfferShippingDetails",
        "shippingRate": {
          "@type": "MonetaryAmount",
          "value": "0",
          "currency": "USD",
        },
        "deliveryTime": {
          "@type": "ShippingDeliveryTime",
          "handlingTime": {
            "@type": "QuantitativeValue",
            "minValue": product.is_pre_order ? 14 : 1,
            "maxValue": product.is_pre_order ? 21 : 3,
            "unitCode": "DAY",
          },
        },
      },
      "hasMerchantReturnPolicy": {
        "@type": "MerchantReturnPolicy",
        "applicableCountry": ["US", "UA", "PL"],
        "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
        "merchantReturnDays": 14,
        "returnMethod": "https://schema.org/ReturnByMail",
      },
    },
  };

  return (
    <main className="bg-white min-h-screen pt-24 md:pt-32 pb-20 font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductClient product={product} category={category} images={images} relatedProducts={relatedProducts} categories={categories} />
    </main>
  );
}
