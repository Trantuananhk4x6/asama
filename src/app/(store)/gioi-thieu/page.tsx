import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site-config";
import { PageHero } from "@/components/ui/banners";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Mũ Bảo Hiểm Đồng Nai là website tư vấn và nhận đặt mũ bảo hiểm cho khách trên toàn quốc, mũ do xưởng sản xuất.",
  alternates: { canonical: "/gioi-thieu" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Giới thiệu"
        title="Giao mũ toàn quốc, đồng hành cùng doanh nghiệp"
        stage="fullface"
        crumbs={<Breadcrumbs inherit items={[{ name: "Trang chủ", url: "/" }, { name: "Giới thiệu", url: "/gioi-thieu" }]} />}
      />
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-[17px] leading-[1.8] text-zinc-700 sm:px-8 lg:py-16">
        <h2 className="font-display text-3xl font-bold text-ink">Website này làm gì</h2>
        <p>Mũ Bảo Hiểm Đồng Nai giúp khách hàng trên toàn quốc tìm hiểu, chọn và đặt mũ bảo hiểm: từ cách chọn kiểu mũ, đo size, kiểm tra tem CR, đến đặt mua lẻ hoặc đặt số lượng cho doanh nghiệp, trường học.</p>
        <h2 className="font-display text-3xl font-bold text-ink">Mũ và đơn hàng</h2>
        <p>Mũ trên website được sản xuất tại xưởng tại Vinhomes Grand Park, phường Long Bình, TP.HCM. Đơn hàng, form liên hệ và hotline <strong>{SITE_CONFIG.hotlinePrimary}</strong> được xử lý trực tiếp, nên bạn luôn trao đổi với người nắm rõ chiếc mũ mình mua.</p>
        <h2 className="font-display text-3xl font-bold text-ink">Chuẩn an toàn</h2>
        <p>Mũ được sản xuất theo quy chuẩn QCVN 2:2021/BKHCN và dán tem hợp quy CR. Hãy đọc bài <Link className="font-bold text-red-700 underline" href="/blog/cach-kiem-tra-tem-cr-that-gia">cách kiểm tra tem CR thật</Link> trước khi nhận hàng.</p>
        <p><Link href="/lien-he" className="inline-flex h-12 items-center rounded-full bg-ink px-6 text-[15px] font-bold text-paper no-underline transition-colors hover:bg-signal">Liên hệ nhận tư vấn</Link></p>
      </article>
    </>
  );
}
