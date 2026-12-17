import Link from "next/link";
import Image from "next/image";
import { eq, asc } from "drizzle-orm";
import { ArrowUpRight, MapPin } from "lucide-react";
import { db, ensureDatabaseReady } from "@/db";
import { categories, products, posts, localPages } from "@/db/schema";
import { Hero } from "@/components/home/hero";
import { BannerCarousel, QuickLinks } from "@/components/home/banner-carousel";
import { ScrollShowcase } from "@/components/home/scroll-showcase";
import { KineticBand } from "@/components/home/kinetic-band";
import { slimProduct } from "@/lib/slim-product";
import { CollectionShelves } from "@/components/home/collection-shelves";
import { ProcessChapter } from "@/components/home/process-chapter";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqSchema } from "@/lib/schema-jsonld";
import { Reveal, WordReveal } from "@/components/ui/reveal";
import { PromoBanner, BannerDuo, StripBanner } from "@/components/ui/banners";
import { CustomOrder } from "@/components/home/custom-order";

export const revalidate = 300; // ISR: tránh gọi Turso ở mỗi lượt xem
export const metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  await ensureDatabaseReady();

  const [allCategories, allProducts, allPosts, allLocals] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    db.select().from(products).where(eq(products.status, "published")),
    db.select().from(posts).where(eq(posts.status, "published")),
    db.select().from(localPages),
  ]);

  const perCat: Record<string, number> = {};
  for (const p of allProducts) perCat[p.categorySlug] = (perCat[p.categorySlug] ?? 0) + 1;
  // mỗi kệ chỉ gửi 8 mẫu xuống trình duyệt
  const taken: Record<string, number> = {};
  const shelfProducts = allProducts.filter((p) => (taken[p.categorySlug] = (taken[p.categorySlug] ?? 0) + 1) <= 8).map(slimProduct);

  const homeFaqs = [
    {
      q: "Mũ bảo hiểm bán ở đây có đạt chuẩn QCVN 2:2021/BKHCN và có tem CR không?",
      a: "Mũ do xưởng sản xuất từ nhựa ABS nguyên sinh, lõi xốp EPS, theo quy chuẩn QCVN 2:2021/BKHCN và dán tem hợp quy CR. Bạn nên kiểm tra tem trước khi nhận hàng.",
    },
    {
      q: "Shop có giao mũ toàn quốc không?",
      a: "Có. Xưởng giao mũ toàn quốc. Bạn chọn mẫu trên website rồi bấm Yêu cầu báo giá, hoặc gọi 0782.088.333 và nhắn Zalo. Thời gian và phí giao đến nơi bạn ở được xác nhận khi đặt hàng.",
    },
    {
      q: "Doanh nghiệp, trường học đặt số lượng lớn có được không?",
      a: "Có. Xưởng nhận in theo yêu cầu cho doanh nghiệp, trường học, đội nhóm. Bạn gửi mẫu, màu và số lượng qua form liên hệ hoặc Zalo để được tư vấn và báo giá.",
    },
    {
      q: "Mũ bán ở đây do ai sản xuất?",
      a: "Mũ được sản xuất tại xưởng tại Vinhomes Grand Park, phường Long Bình, TP.HCM, đạt QCVN 2:2021/BKHCN. Tư vấn và đơn hàng được xử lý trực tiếp qua hotline 0782.088.333 và Zalo.",
    },
  ];

  return (
    <>
      <JsonLd data={buildFaqSchema(homeFaqs)} />

      <Hero />
      <KineticBand />
      <BannerCarousel />
      <QuickLinks />
      
      <BannerDuo />

      <ScrollShowcase categories={allCategories} />

      <section id="san-pham" className="border-b-2 border-ink bg-paper-deep py-20 lg:py-28" aria-labelledby="san-pham-h">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <h2 id="san-pham-h" className="display-xl text-[clamp(2.6rem,5.2vw,4.6rem)]">
              <WordReveal text={"Bộ sưu tập\nmũ bảo hiểm"} />
            </h2>
            <Reveal className="max-w-xs text-sm leading-relaxed text-zinc-600">
              Mỗi dòng mũ một kệ. Vuốt ngang để xem thêm, bấm vào mẫu để xem ảnh và đặt hàng.
            </Reveal>
          </div>
          <CollectionShelves categories={allCategories} products={shelfProducts} counts={perCat} />
          <div className="mt-12 text-center">
            <Link href="/mu-bao-hiem" className="btn-pop inline-flex h-14 items-center gap-2 border-2 border-ink bg-ink px-10 text-[15px] font-bold uppercase tracking-wide text-paper hover:bg-signal">
              Xem toàn bộ {allProducts.length} mẫu mũ <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>

      <PromoBanner image="/images/banners/road.jpg" cta={{ label: "Chọn size & mua", href: "/mu-bao-hiem" }} eyebrow="Mua lẻ" title={"Đội đúng chuẩn.\nĐi đường yên tâm."} body="Mũ đạt QCVN 2:2021/BKHCN, dán tem hợp quy CR. Chọn size theo vòng đầu hoặc gọi xưởng để được tư vấn." />

      <StripBanner />

      <ProcessChapter />

      <PromoBanner image="/images/banners/quality.jpg" reverse eyebrow="Kiểm định" title={"Thử dây quai,\nthử độ bền."} body="Mỗi lô được kiểm tra dây quai, khóa và độ bền vỏ trước khi dán tem hợp quy CR." cta={{ label: "Xem cẩm nang", href: "/blog" }} />

      <CustomOrder />


      <section className="py-16 lg:py-24" aria-labelledby="cam-nang">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <h2 id="cam-nang" className="font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.15]">
              <WordReveal text={"Cẩm nang\nan toàn"} />
            </h2>
            <Link href="/blog" className="group inline-flex min-h-11 items-center gap-2 text-[15px] font-bold">
              <span className="link-draw">Tất cả bài viết</span> <ArrowUpRight className="h-5 w-5" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {allPosts.slice(0, 4).map((post, i) => (
              <Reveal key={post.slug} delay={i * 0.07}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-clip rounded-2xl border border-zinc-200 bg-white transition-[border-color,box-shadow] duration-300 hover:border-zinc-400 hover:shadow-[0_18px_40px_-24px_rgba(27,26,28,.5)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-paper-deep">
                    <Image
                      src={post.coverImage}
                      alt={post.title}
                      fill
                      sizes="(max-width: 768px) 92vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[13px] font-semibold text-red-700">
                      {post.isPillar ? "Cẩm nang trụ cột" : post.category}
                    </span>
                    <h3 className="font-display mt-2 text-[19px] font-bold leading-snug">{post.title}</h3>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-600">{post.tldr}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-zinc-200 bg-white py-16 lg:py-24" aria-labelledby="faq">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-4 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="faq" className="font-display mb-8 text-[clamp(1.8rem,3vw,2.7rem)] font-bold leading-[1.15]">
              <WordReveal text={"Hỏi nhanh,\nđáp thẳng"} />
            </h2>
            <div className="divide-y divide-zinc-200 border-y border-zinc-200">
              {homeFaqs.map((faq, i) => (
                <details key={faq.q} className="group" open={i === 0}>
                  <summary className="flex min-h-11 cursor-pointer list-none items-start gap-4 py-5 [&::-webkit-details-marker]:hidden">
                    <h3 className="flex-1 text-[17px] font-semibold leading-snug">{faq.q}</h3>
                    <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-zinc-300 text-xl leading-none transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-6 pr-12 text-[16px] leading-relaxed text-zinc-700">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-zinc-200 bg-paper p-6 sm:p-8">
              <div className="mb-5 flex items-center gap-2">
                <MapPin className="h-6 w-6 text-red-700" />
                <h3 className="font-display text-2xl font-semibold">Giao mũ toàn quốc</h3>
              </div>
              <p className="mb-5 text-[15px] leading-relaxed">Ở tỉnh nào cũng đặt được. Thời gian và phí giao xác nhận khi đặt hàng. Khách ở Đồng Nai xem thêm theo khu vực:</p>
              <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
                {allLocals.map((loc) => (
                  <li key={loc.slug}>
                    <Link href={`/khu-vuc/${loc.slug}`} className="group flex min-h-11 items-center justify-between gap-3 py-3.5 transition-colors hover:text-red-700">
                      <span>
                        <span className="block text-[17px] font-bold">{loc.districtName}</span>
                      </span>
                      <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
