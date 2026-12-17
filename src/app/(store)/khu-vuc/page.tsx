import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { db, ensureDatabaseReady } from "@/db";
import { localPages } from "@/db/schema";
import { PageHero } from "@/components/ui/banners";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_CONFIG } from "@/lib/site-config";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Mua mũ bảo hiểm ở Đồng Nai",
  description: "Xưởng giao mũ toàn quốc. Xem thông tin riêng cho khách ở Biên Hòa, Long Thành, Nhơn Trạch, Trảng Bom, Long Khánh và các khu vực khác của Đồng Nai.",
  alternates: { canonical: "/khu-vuc" },
};

export default async function AreasPage() {
  await ensureDatabaseReady();
  const areas = await db.select().from(localPages);
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: "Khu vực giao mũ bảo hiểm tại Đồng Nai",
        itemListElement: areas.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a.districtName, url: `${SITE_CONFIG.url}/khu-vuc/${a.slug}` })),
      }} />
      <PageHero
        eyebrow="Khu vực phục vụ"
        title="Mua mũ bảo hiểm ở Đồng Nai"
        tldr="Xưởng giao mũ toàn quốc. Nếu bạn ở Đồng Nai, chọn khu vực để xem các khu công nghiệp gần bạn và cách đặt mũ."
        stage="nua-dau"
        crumbs={<Breadcrumbs inherit items={[{ name: "Trang chủ", url: "/" }, { name: "Khu vực", url: "/khu-vuc" }]} />}
      />
      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8 lg:py-16">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((a) => (
            <li key={a.slug}>
              <Link href={`/khu-vuc/${a.slug}`} className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-6 transition-[border-color,box-shadow] duration-300 hover:border-zinc-400 hover:shadow-[0_18px_40px_-24px_rgba(27,26,28,.5)]">
                <span className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-red-50 text-red-700"><MapPin className="h-5 w-5" /></span>
                <span className="font-display text-2xl font-bold">{a.districtName}</span>
                <span className="mt-2 flex-1 text-[14px] leading-relaxed text-zinc-600">{a.serviceAreas}</span>
                <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-bold text-red-700">Xem khu vực <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
