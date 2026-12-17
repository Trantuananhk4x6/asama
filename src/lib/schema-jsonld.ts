import { SITE_CONFIG } from "./site-config";
import type { Product, Post, Review } from "@/db/schema";

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_CONFIG.url}/#organization`,
    name: SITE_CONFIG.name,
    legalName: SITE_CONFIG.legalName,
    url: SITE_CONFIG.url,
    logo: `${SITE_CONFIG.url}/icon.png`,
    ...(SITE_CONFIG.email ? { email: SITE_CONFIG.email } : {}),
    telephone: SITE_CONFIG.hotlinePrimary,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONFIG.address.street,
      addressLocality: SITE_CONFIG.address.district,
      addressRegion: SITE_CONFIG.address.city,
      addressCountry: SITE_CONFIG.address.country,
    },
    sameAs: SITE_CONFIG.sameAs,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+84-782-088-333",
        contactType: "sales",
        areaServed: "VN",
        availableLanguage: ["Vietnamese"],
      },
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_CONFIG.url}/#website`,
    url: SITE_CONFIG.url,
    name: SITE_CONFIG.name,
    publisher: { "@id": `${SITE_CONFIG.url}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_CONFIG.url}/mu-bao-hiem?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_CONFIG.url}${item.url}`,
    })),
  };
}

export function buildFaqSchema(faqs: FaqItem[]) {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

export function buildProductSchema(product: Product, productReviews: Review[]) {
  const images: string[] = JSON.parse(product.imagesJson || "[]").map((img: string) =>
    img.startsWith("http") ? img : `${SITE_CONFIG.url}${img}`
  );
  const productUrl = `${SITE_CONFIG.url}/mu-bao-hiem/${product.categorySlug}/${product.slug}`;
  const availabilityUrl =
    product.availability === "InStock" && product.stock > 0
      ? "https://schema.org/InStock"
      : product.availability === "PreOrder"
      ? "https://schema.org/PreOrder"
      : "https://schema.org/OutOfStock";

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: images,
    description: product.tldr,
    sku: product.sku,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    ...(SITE_CONFIG.showPriceInSchema && product.price > 0 ? { offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "VND",
      price: product.price,
      priceValidUntil: "2027-12-31",
      availability: availabilityUrl,
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: SITE_CONFIG.name,
      },
    } } : {}),
    // Không xuất aggregateRating/review: dữ liệu đánh giá hiện là mẫu, chưa có đánh giá thật từ khách.
  };
}

/**
 * Princeton GEO "Triple-Stack": BlogPosting + ItemList + FAQPage in a single @graph
 */
export function buildTripleStackArticleSchema(post: Post) {
  const faqs: FaqItem[] = JSON.parse(post.faqsJson || "[]");
  const itemList: Array<{ name: string; url: string }> = JSON.parse(post.itemListJson || "[]");
  const postUrl = `${SITE_CONFIG.url}/blog/${post.slug}`;
  const coverUrl = post.coverImage.startsWith("http")
    ? post.coverImage
    : `${SITE_CONFIG.url}${post.coverImage}`;

  const graph: Record<string, unknown>[] = [
    {
      "@type": "BlogPosting",
      "@id": `${postUrl}#article`,
      headline: post.title.slice(0, 110),
      description: post.metaDescription,
      image: [coverUrl],
      inLanguage: "vi-VN",
      articleSection: post.category,
      wordCount: post.content.split(/\s+/).length,
      isPartOf: { "@id": `${SITE_CONFIG.url}/#website` },
      speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "[data-speakable]"] },
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": postUrl,
      },
      author: /ASAMA|Xưởng|Công ty/i.test(post.authorName)
        ? { "@id": `${SITE_CONFIG.url}/#organization` }
        : {
            "@type": "Person",
            name: post.authorName,
            jobTitle: post.authorJobTitle,
          },
      publisher: {
        "@id": `${SITE_CONFIG.url}/#organization`,
      },
    },
  ];

  if (itemList.length > 0) {
    graph.push({
      "@type": "ItemList",
      "@id": `${postUrl}#itemlist`,
      itemListElement: itemList.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.name,
        url: item.url.startsWith("http") ? item.url : `${SITE_CONFIG.url}${item.url}`,
      })),
    });
  }

  if (faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${postUrl}#faq`,
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}


/**
 * Trang khu vực: mô tả dịch vụ giao mũ tại khu vực, nhà cung cấp là xưởng (địa chỉ thật).
 * Không khai báo cửa hàng/điểm bán tại Đồng Nai khi chưa có.
 */
export function buildLocalBusinessSchema(loc: { slug: string; districtName: string; city: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_CONFIG.url}/khu-vuc/${loc.slug}#service`,
    name: `Mũ bảo hiểm giao tại ${loc.districtName}, ${loc.city}`,
    serviceType: "Bán và giao mũ bảo hiểm, nhận in theo yêu cầu cho doanh nghiệp",
    url: `${SITE_CONFIG.url}/khu-vuc/${loc.slug}`,
    areaServed: { "@type": "AdministrativeArea", name: `${loc.districtName}, ${loc.city}` },
    provider: {
      "@type": "Organization",
      name: SITE_CONFIG.supplier.name,
      url: SITE_CONFIG.supplier.url,
      telephone: SITE_CONFIG.hotlinePrimary,
      address: { "@type": "PostalAddress", streetAddress: SITE_CONFIG.address.full, addressCountry: "VN" },
    },
    isPartOf: { "@id": `${SITE_CONFIG.url}/#website` },
  };
}
