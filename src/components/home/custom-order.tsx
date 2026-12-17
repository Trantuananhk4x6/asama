import Image from "next/image";
import { ArrowUpRight, Phone } from "lucide-react";
import { Reveal, WordReveal } from "@/components/ui/reveal";
import { SITE_CONFIG } from "@/lib/site-config";

const STEPS = [
  { n: "01", t: "Gửi yêu cầu", d: "Cho xưởng biết mẫu mũ, số lượng, màu sơn và hình cần in. Chỉ cần tin nhắn Zalo." },
  { n: "02", t: "Xưởng tư vấn & báo giá", d: "Xưởng đề xuất kiểu mũ, cách in và báo giá, thời gian cụ thể cho đơn của bạn." },
  { n: "03", t: "Sản xuất", d: "Sơn, in và kiểm tra từng lô tại xưởng sản xuất. Thời gian báo cụ thể theo đơn." },
  { n: "04", t: "Giao cả lô", d: "Đóng thùng và giao toàn quốc. Phí và thời gian giao xác nhận khi chốt đơn." },
];

const PHOTOS = [
  { src: "/images/banners/paint.jpg", t: "Sơn đúng màu thương hiệu", pos: "object-right", cls: "sm:col-span-2 aspect-[16/9]" },
  { src: "/images/banners/quality.jpg", t: "Thử dây quai & độ bền", pos: "object-right", cls: "aspect-[4/3]" },
  { src: "/images/banners/warehouse.jpg", t: "Đóng thùng theo lô", pos: "object-right", cls: "aspect-[4/3]" },
];

export function CustomOrder() {
  const tel = `tel:${SITE_CONFIG.hotlinePrimary.replace(/\D/g, "")}`;
  return (
    <section id="in-theo-yeu-cau" style={{ background: "radial-gradient(circle at 85% 10%, #3d6291 0%, #1c3557 55%)" }} className="relative overflow-hidden py-16 text-paper lg:py-24" aria-labelledby="in-theo-yeu-cau-h">
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 text-[15px] font-semibold text-paper/90">Dành cho doanh nghiệp</p>
          <h2 id="in-theo-yeu-cau-h" className="font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.15]">
            <WordReveal text={"Nhận in theo yêu cầu\ncho doanh nghiệp"} />
          </h2>
          <p className="mt-5 text-[17px] leading-relaxed text-paper/90">
            Đồng phục cho đội giao hàng, quà tặng đối tác hay mũ cho cả trường học: xưởng làm theo mẫu bạn gửi, từ vài chục đến vài nghìn chiếc.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {PHOTOS.map((p, i) => (
              <Reveal key={p.src} delay={i * 0.08} className={p.cls.includes("col-span-2") ? "sm:col-span-2" : ""}>
                <figure className={`relative isolate overflow-hidden rounded-2xl bg-ink ${p.cls.replace("sm:col-span-2", "")}`}>
                  <Image src={p.src} alt={p.t} fill sizes="(max-width:1024px) 92vw, 46vw" className={`object-cover ${p.pos}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                  <figcaption className="absolute bottom-4 left-5 right-5 font-display text-lg font-semibold text-paper sm:text-xl">{p.t}</figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          <div className="flex flex-col lg:col-span-5">
            <ol className="space-y-3" role="list">
              {STEPS.map((s, i) => (
                <li key={s.n} className="list-none">
                <Reveal delay={i * 0.07}>
                  <div className="flex gap-4 rounded-2xl bg-white p-5 text-ink">
                    <span className="font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1c3557] text-lg font-semibold text-paper">{s.n}</span>
                    <div>
                      <p className="font-display text-xl font-semibold leading-tight">{s.t}</p>
                      <p className="mt-1 text-[14px] leading-relaxed text-zinc-600">{s.d}</p>
                    </div>
                  </div>
                </Reveal>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={"https://zalo.me/0782088333"}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-13 min-h-12 items-center gap-2 rounded-full bg-paper px-7 text-[15px] font-bold text-[#1c3557] transition-colors hover:bg-white"
              >
                Gửi yêu cầu qua Zalo <ArrowUpRight className="h-5 w-5" />
              </a>
              <a href={tel} className="inline-flex h-13 min-h-12 items-center gap-2 rounded-full border border-paper/60 px-7 text-[15px] font-bold transition-colors hover:border-paper hover:bg-paper/10">
                <Phone className="h-4 w-4" /> {SITE_CONFIG.hotlinePrimary}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
