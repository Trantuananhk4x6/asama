import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { ContactForm } from "@/components/contact/contact-form";

export function FinalCta() {
  const tel = `tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`;
  return (
    <section style={{ background: "radial-gradient(circle at 80% 30%, #e2474a 0%, #bf1f26 55%)" }} className="relative overflow-hidden px-4 py-16 text-paper sm:px-8 lg:py-24" aria-labelledby="cta-cuoi">
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="mb-3 text-[15px] font-semibold">Liên hệ xưởng</p>
        <h2 id="cta-cuoi" className="font-display max-w-3xl text-[clamp(2.1rem,4.4vw,3.8rem)] font-bold leading-[1.12] text-balance">
          Cần vài chiếc hay vài trăm chiếc, <span>xưởng đều nhận.</span>
        </h2>
        <p className="mt-5 max-w-xl text-[17px] leading-relaxed">
          Nhắn Zalo hoặc gọi trực tiếp. Xưởng tư vấn kiểu mũ, màu sơn và cách in phù hợp với đội nhóm của bạn.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a href="https://zalo.me/0782088333" target="_blank" rel="noopener noreferrer" className="inline-flex h-13 min-h-12 items-center gap-2 rounded-full bg-paper px-7 text-[16px] font-bold text-[#a51b21] transition-colors hover:bg-white">
            Nhắn Zalo cho xưởng <ArrowUpRight className="h-5 w-5" />
          </a>
          <a href={tel} className="inline-flex h-13 min-h-12 items-center gap-2 rounded-full border border-paper/70 px-7 text-[16px] font-bold transition-colors hover:border-paper hover:bg-paper/10">
            <Phone className="h-5 w-5" /> {SITE_CONFIG.hotlinePrimary}
          </a>
          <Link href="/mu-bao-hiem" className="group inline-flex h-13 min-h-12 items-center gap-2 rounded-full px-4 text-[16px] font-bold">
            <span className="link-draw">Xem tất cả mũ</span> <ArrowUpRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
      <div className="lg:col-span-5 [body:has([data-contact-page])_&]:hidden"><ContactForm compact source="cuoi-trang" /></div>
      </div>
    </section>
  );
}
