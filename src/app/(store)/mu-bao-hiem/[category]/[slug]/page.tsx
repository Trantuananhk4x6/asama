import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { and, eq, ne } from "drizzle-orm";
import { Star, CheckCircle2, Scale } from "lucide-react";
import { db, ensureDatabaseReady } from "@/db";
import { categories, products, reviews } from "@/db/schema";
import { buildProductSchema, buildFaqSchema, type FaqItem } from "@/lib/schema-jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { RichText } from "@/components/product/rich-text";
import { PdpBuyBox, type ProductVariant } from "@/components/product/pdp-buy-box";
import { ProductCard } from "@/components/product/product-card";
import { RecentlyViewed, TrackView } from "@/components/product/product-strip";
import { themeOf } from "@/lib/category-theme";
import { slimProduct } from "@/lib/slim-product";
import { PdpGallery } from "@/components/product/pdp-gallery";
import { MobileBuyBar } from "@/components/product/mobile-buy-bar";
import { PromoBanner, TrustBar } from "@/components/ui/banners";

export const revalidate = 300; // ISR: tránh gọi Turso ở mỗi lượt xem
export async function generateStaticParams() { return []; } // bật ISR theo yêu cầu

const SPEC_LABELS: Record<string, string> = {
  shell: "Chất liệu vỏ ngoài",
  eps: "Lõi xốp hấp thụ xung lực",
  weight: "Trọng lượng thực tế",
  certification: "Tiêu chuẩn chứng nhận",
  lining: "Lớp vải lót bên trong",
  visor: "Kính chắn gió / Mỏ kết",
  strap: "Dây quai & Khóa cài",
  warranty: "Chính sách bảo hành",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  await ensureDatabaseReady();
  const { slug } = await params;
  const [product] = await db.select().from(products).where(eq(products.slug, slug));
  if (!product) return { title: "Sản phẩm không tồn tại" };
  const images: string[] = JSON.parse(product.imagesJson || "[]");
  return {
    title: product.metaTitle,
    description: product.metaDescription,
    alternates: { canonical: `/mu-bao-hiem/${product.categorySlug}/${product.slug}` },
    openGraph: {
      url: `/mu-bao-hiem/${product.categorySlug}/${product.slug}`,
      title: product.metaTitle,
      description: product.metaDescription,
      images: images[0] ? [{ url: images[0], width: 800, height: 800, alt: product.name }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  await ensureDatabaseReady();
  const { category, slug } = await params;

  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.status, "published")));

  if (!product) notFound();
  if (product.categorySlug !== category) permanentRedirect(`/mu-bao-hiem/${product.categorySlug}/${product.slug}`);

  const [[cat], productReviews, relatedProducts] = await Promise.all([
    db.select().from(categories).where(eq(categories.slug, category)),
    db.select().from(reviews).where(eq(reviews.productSlug, product.slug)),
    db
      .select()
      .from(products)
      .where(and(eq(products.status, "published"), eq(products.categorySlug, product.categorySlug), ne(products.slug, product.slug)))
      .limit(4),
  ]);

  const images: string[] = JSON.parse(product.imagesJson || "[]");
  const mainImage = images[0] || "/images/helmet-a152.jpg";
  const variants: ProductVariant[] = JSON.parse(product.variantsJson || "[]");
  const specs: Record<string, string> = JSON.parse(product.specsJson || "{}");
  const faqs: FaqItem[] = JSON.parse(product.faqsJson || "[]");
  const comparison: Array<{
    feature: string;
    current: string;
    alt1Name: string;
    alt1: string;
    alt2Name: string;
    alt2: string;
  }> = JSON.parse(product.comparisonJson || "[]");

  const productSchema = buildProductSchema(product, productReviews);
  const faqSchema = buildFaqSchema(faqs);

  return (
    <>
      <JsonLd data={productSchema} />
      <JsonLd data={faqSchema} />

      <article className="mx-auto max-w-[1400px] px-4 pb-6 pt-6 sm:px-8">
        <Breadcrumbs
          items={[
            { name: "Trang chủ", url: "/" },
            { name: "Mũ bảo hiểm", url: "/mu-bao-hiem" },
            { name: cat?.shortName || category, url: `/mu-bao-hiem/${category}` },
            { name: product.name, url: `/mu-bao-hiem/${category}/${product.slug}` },
          ]}
        />

        <section className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <PdpGallery images={images} name={product.name} sku={product.sku} />
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-[13px] font-semibold">
                <Link
                  href={`/mu-bao-hiem/${category}`}
                  style={{ background: themeOf(category).base, color: themeOf(category).fg }}
                  className="rounded-full px-3 py-1"
                >
                  {cat?.shortName || category}
                </Link>
                <span className="text-zinc-500">SKU {product.sku}</span>
                {product.reviewCount > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-4 w-4 fill-hazard text-ink" />
                    {product.ratingValue}/5 · {product.reviewCount} đánh giá
                  </span>
                )}
              </div>
              <h1 className="font-display mt-4 text-[clamp(1.6rem,2.6vw,2.4rem)] font-semibold leading-[1.1]">
                {product.name}
              </h1>
            </div>

            {/* GEO/AIO: TL;DR ngay đầu trang để AI trích xuất */}
            <div className="text-[16px] leading-relaxed">
              {product.tldr}
            </div>

            <PdpBuyBox product={product} variants={variants} mainImage={mainImage} />
          </div>
        </section>
      </article>

      <div className="mt-10">
        <TrustBar />
      </div>

      <div className="mx-auto max-w-[1400px] space-y-20 px-4 py-16 sm:px-8 lg:py-24">
        {/* MÔ TẢ + THÔNG SỐ */}
        <section className="grid gap-10 lg:grid-cols-12 lg:gap-16" aria-labelledby="thong-so">
          <div className="lg:col-span-7">
            <p className="mb-2 text-[15px] font-semibold text-red-700">Mô tả sản phẩm</p>
            <h2 id="thong-so" className="font-display mb-6 text-3xl font-bold leading-[1.15] sm:text-[2.6rem]">
              Chi tiết {product.name.replace(/^Mũ bảo hiểm\s*/i, "")}
            </h2>
            {product.description && <div className="pdp-rich"><RichText text={product.description} /></div>}
          </div>

          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              {Object.keys(specs).length > 0 && (
                <div className="overflow-clip rounded-2xl border border-zinc-200 bg-white">
                  <div className="border-b border-zinc-200 px-5 py-4 font-display text-[19px] font-bold">Thông số kỹ thuật</div>
                  <dl>
                    {Object.entries(specs).map(([key, value]) => (
                      <div key={key} className="grid grid-cols-[40%_1fr] border-b border-zinc-200 last:border-b-0">
                        <dt className="bg-paper px-5 py-3.5 text-[14px] font-medium text-zinc-600">{SPEC_LABELS[key] || key}</dt>
                        <dd className="px-4 py-3.5 text-[15px] font-medium text-ink">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
              <div className="mt-5 rounded-2xl border border-zinc-200 bg-paper-deep/60 p-5 sm:p-6">
                <p className="font-display text-[22px] font-bold leading-tight">Muốn đặt mẫu này?</p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-zinc-600">Gửi số lượng, màu, logo (nếu có). Chúng tôi báo giá và thời gian làm.</p>
                <Link href="/lien-he" className="mt-4 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-bold text-paper transition-colors hover:bg-signal">Nhận báo giá</Link>
              </div>
            </div>
          </aside>
        </section>

        {/* FAQ (khớp FAQPage JSON-LD) */}
        {faqs.length > 0 && (
          <section aria-labelledby="faq-sp">
            <h2 id="faq-sp" className="font-display mb-6 text-2xl font-bold leading-tight sm:text-4xl">
              Hỏi nhanh về sản phẩm
            </h2>
            <div className="max-w-4xl divide-y divide-zinc-200 border-y border-zinc-200">
              {faqs.map((faq, i) => (
                <details key={faq.q} className="group" open={i === 0}>
                  <summary className="flex min-h-11 cursor-pointer list-none items-start gap-4 py-5 [&::-webkit-details-marker]:hidden">
                    <h3 className="flex-1 text-[17px] font-semibold leading-snug">{faq.q}</h3>
                    <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-zinc-300 text-xl leading-none transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-6 pr-12 text-[16px] leading-relaxed text-zinc-700">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* ĐÁNH GIÁ (khớp Review JSON-LD) */}
        {productReviews.length > 0 && (
          <section aria-labelledby="danh-gia">
            <h2 id="danh-gia" className="font-display mb-8 text-2xl font-semibold leading-tight sm:text-4xl">
              Khách nói gì
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              {productReviews.map((r) => (
                <figure key={r.id} className="rounded-2xl border border-zinc-200 bg-white p-6">
                  <div className="flex items-center justify-between gap-3">
                    <figcaption className="font-bold">{r.authorName}</figcaption>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-ink">
                      <CheckCircle2 className="h-4 w-4 text-signal" /> Đã mua hàng
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    <span className="text-signal">{"★".repeat(r.rating)}</span> · Size {r.helmetSize} · {r.createdAt}
                  </p>
                  <h3 className="font-display mt-3 text-lg font-bold">{r.title}</h3>
                  <blockquote className="mt-1 text-sm leading-relaxed text-zinc-700">{r.comment}</blockquote>
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>

      <PromoBanner />

      {relatedProducts.length > 0 && (
        <section className="border-t border-zinc-200 bg-white py-16 lg:py-24" aria-labelledby="lien-quan">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
            <h2 id="lien-quan" className="font-display mb-8 text-2xl font-bold leading-tight sm:text-4xl">
              Mẫu cùng loại
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {relatedProducts.map((p) => (
                <ProductCard key={p.slug} product={slimProduct(p)} />
              ))}
            </div>
          </div>
        </section>
      )}

      <RecentlyViewed exclude={product.slug} />
      <TrackView slug={product.slug} />
      <MobileBuyBar
        item={{
          sku: variants[0]?.sku || product.sku,
          slug: product.slug,
          categorySlug: product.categorySlug,
          name: product.name,
          variant: variants[0] ? `${variants[0].size}, ${variants[0].color}` : "Size, màu xưởng tư vấn",
          price: product.price + (variants[0]?.priceDelta || 0),
          qty: 1,
          image: mainImage,
        }}
      />
    </>
  );
}
