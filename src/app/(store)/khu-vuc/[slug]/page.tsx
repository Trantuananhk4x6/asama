import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { MapPin, Truck, Building2, CheckCircle2, PhoneCall } from "lucide-react";
import { db, ensureDatabaseReady } from "@/db";
import { localPages } from "@/db/schema";
import { buildFaqSchema, buildLocalBusinessSchema, type FaqItem } from "@/lib/schema-jsonld";
import { SITE_CONFIG } from "@/lib/site-config";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHero, PromoBanner } from "@/components/ui/banners";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { getCatalog } from "@/lib/catalog";
import { ProductCard } from "@/components/product/product-card";
import { ContactForm } from "@/components/contact/contact-form";
import Link from "next/link";

export const revalidate = 300; // ISR: tránh gọi Turso ở mỗi lượt xem
export async function generateStaticParams() { return []; } // bật ISR theo yêu cầu

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await ensureDatabaseReady();
  const { slug } = await params;
  const [loc] = await db.select().from(localPages).where(eq(localPages.slug, slug));
  if (!loc) return { title: "Khu vực không tồn tại" };
  return {
    title: loc.metaTitle.replace(/\s*\|\s*ASAMA Helmet\s*$/i, ""),
    openGraph: { type: "website", title: loc.metaTitle.replace(/\s*\|\s*ASAMA Helmet\s*$/i, ""), description: loc.metaDescription, url: `/khu-vuc/${slug}` },
    description: loc.metaDescription,
    alternates: { canonical: `/khu-vuc/${slug}` },
  };
}

export default async function LocalLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureDatabaseReady();
  const { slug } = await params;

  const [loc] = await db.select().from(localPages).where(eq(localPages.slug, slug));
  if (!loc) notFound();

  // Mỗi dòng mũ phổ biến một mẫu
  const { products: all } = await getCatalog();
  const featuredProducts = ["nua-dau", "ba-phan-tu", "fullface", "tre-em"].flatMap((c) => all.find((p) => p.categorySlug === c) ?? []);

  const siblings = (await db.select().from(localPages)).filter((l) => l.slug !== loc.slug);
  const faqs: FaqItem[] = JSON.parse(loc.faqsJson || "[]");
  const faqSchema = buildFaqSchema(faqs);

  return (
    <>
      <JsonLd data={faqSchema} />
      <JsonLd data={buildLocalBusinessSchema(loc)} />
      <PageHero
        eyebrow={`Khu vực ${loc.districtName} · ${loc.city}`}
        title={loc.headline}
        tldr={loc.tldr}
        stage="nua-dau"
        crumbs={<Breadcrumbs inherit items={[{ name: "Trang chủ", url: "/" }, { name: `Khu vực ${loc.districtName}`, url: `/khu-vuc/${loc.slug}` }]} />}
      />
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-12 grid gap-4 md:grid-cols-3">
        {[
          { Icon: MapPin, t: "Nơi giao & xưởng sản xuất", d: loc.address },
          { Icon: Truck, t: "Thời gian giao hàng", d: loc.deliveryTime },
          { Icon: Building2, t: "Khu vực & KCN gần bạn", d: loc.serviceAreas },
        ].map(({ Icon, t, d }) => (
          <div key={t} className="rounded-2xl border border-zinc-200 bg-white p-6">
            <span className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-red-50 text-red-700"><Icon className="h-5 w-5" /></span>
            <p className="font-display text-lg font-semibold">{t}</p>
            <p className="mt-1 text-sm leading-relaxed text-zinc-600">{d}</p>
          </div>
        ))}
      </div>

      {/* Authentic Local Proof & Case Study */}
      <section className="mb-12 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-display text-2xl font-semibold">Mua mũ bảo hiểm tại {loc.districtName}</h2>
          <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-zinc-700">
            {loc.content.split("\n\n").map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          {loc.localCaseStudy?.trim() && (
            <div className="mt-6 rounded-2xl bg-paper-deep p-4">
              <p className="flex items-center gap-1.5 text-[13px] font-semibold text-zinc-600">
                <CheckCircle2 className="h-4 w-4" /> Dự án tại địa phương
              </p>
              <p className="mt-1.5 text-sm">{loc.localCaseStudy}</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-paper-deep/60 p-6 sm:p-8 lg:col-span-5">
          <h2 className="font-display text-xl font-semibold">Câu hỏi thường gặp</h2>
          <div className="mt-4 space-y-3">
            {faqs.map((faq) => (
              <details key={faq.q} className="group rounded-xl border border-zinc-200 bg-white p-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-bold [&::-webkit-details-marker]:hidden">{faq.q}<span aria-hidden className="text-xl leading-none transition-transform group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display mb-6 text-2xl font-bold text-ink">
          Mẫu mũ bảo hiểm giao tại {loc.districtName}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {featuredProducts.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
      <section className="mt-14 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-semibold">Khu vực khác tại Đồng Nai</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {siblings.map((l) => (
              <li key={l.slug}><Link href={`/khu-vuc/${l.slug}`} className="inline-flex h-11 items-center rounded-full border border-zinc-300 bg-white px-4 text-[14px] font-semibold transition-colors hover:border-ink">{l.districtName}</Link></li>
            ))}
          </ul>
          <p className="mt-5 text-[15px] leading-relaxed text-zinc-700">Đọc thêm: <Link className="font-bold text-red-700 underline" href="/blog/mua-mu-bao-hiem-o-dong-nai">mua mũ bảo hiểm ở Đồng Nai cần xem gì</Link>, <Link className="font-bold text-red-700 underline" href="/blog/cach-chon-size-mu-bao-hiem">cách chọn size</Link>.</p>
        </div>
        <div className="lg:col-span-7"><ContactForm source={`khu-vuc-${loc.slug}`} /></div>
      </section>
      <PromoBanner image="/images/banners/delivery.jpg" eyebrow="Giao hàng" title={"Giao mũ toàn quốc.\nĐồng hành cùng doanh nghiệp."} body="Gọi hoặc nhắn Zalo để chốt thời gian và phí giao đến nơi bạn ở." cta={{ label: "Xem sản phẩm", href: "/mu-bao-hiem" }} />
    </div>
    </>
  );
}
