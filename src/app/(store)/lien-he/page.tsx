import type { Metadata } from "next";
import { Phone, MapPin, MessageCircle } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { PageHero } from "@/components/ui/banners";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { ContactForm } from "@/components/contact/contact-form";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  title: "Liên hệ & tư vấn mũ bảo hiểm",
  description: "Gọi, nhắn Zalo hoặc để lại số điện thoại để được tư vấn mũ bảo hiểm, đặt số lượng và nhận in theo yêu cầu cho doanh nghiệp. Giao toàn quốc.",
  alternates: { canonical: "/lien-he" },
};

export default function ContactPage() {
  const tel = `tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", name: "Liên hệ", url: `${SITE_CONFIG.url}/lien-he`, inLanguage: "vi-VN" }} />
      <PageHero
        eyebrow="Liên hệ"
        title="Cần mũ bảo hiểm? Nói với xưởng, có người trả lời ngay."
        tldr="Gọi, nhắn Zalo hoặc để lại số điện thoại. Xưởng tư vấn kiểu mũ, size và báo giá. Giao mũ toàn quốc."
        stage="kinh-am"
        crumbs={<Breadcrumbs inherit items={[{ name: "Trang chủ", url: "/" }, { name: "Liên hệ", url: "/lien-he" }]} />}
      />
      <div data-contact-page className="mx-auto grid max-w-[1200px] gap-8 px-4 py-12 sm:px-8 lg:grid-cols-12 lg:py-16">
        <div className="space-y-4 lg:col-span-5">
          <a href={SITE_CONFIG.zalo} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-5 transition-[border-color,box-shadow] duration-300 hover:border-zinc-400 hover:shadow-[0_18px_40px_-24px_rgba(27,26,28,.5)]">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#0068ff] text-white"><MessageCircle className="h-6 w-6" /></span>
            <span><span className="font-display block text-xl font-semibold">Nhắn Zalo</span><span className="text-[14px] text-zinc-600">Gửi ảnh mẫu, số lượng, logo</span></span>
          </a>
          <a href={tel} className="flex min-h-11 items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-5 transition-[border-color,box-shadow] duration-300 hover:border-zinc-400 hover:shadow-[0_18px_40px_-24px_rgba(27,26,28,.5)]">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-signal text-white"><Phone className="h-6 w-6" /></span>
            <span><span className="font-display block text-xl font-semibold">{SITE_CONFIG.hotlinePrimary}</span><span className="text-[14px] text-zinc-600">Hotline xưởng · {SITE_CONFIG.hotlineSecondary}</span></span>
          </a>
          <div className="flex items-start gap-4 rounded-2xl border border-zinc-200 bg-paper-deep/60 p-5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-red-700"><MapPin className="h-6 w-6" /></span>
            <span className="text-[14px] leading-relaxed text-zinc-700"><span className="font-display mb-1 block text-lg font-semibold text-ink">Xưởng sản xuất</span>{SITE_CONFIG.address.full}. Hẹn trước nếu muốn ghé xem mẫu. Mũ được giao toàn quốc.</span>
          </div>
        </div>
        <div className="lg:col-span-7"><ContactForm source="trang-lien-he" /></div>
      </div>
    </>
  );
}
