import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Factory, PenTool, Truck } from "lucide-react";

const STEPS = [
  { t: "Gửi logo & số lượng", d: "Gửi file logo, màu thương hiệu và số lượng qua Zalo hoặc điện thoại. Xưởng tư vấn kiểu dáng phù hợp ngân sách.", img: "/images/banners/half.jpg", Icon: PenTool, from: "#e2474a", to: "#9f141b" },
  { t: "Tư vấn & duyệt mẫu", d: "Xưởng tư vấn kiểu mũ, màu và cách in, rồi bạn duyệt mẫu trước khi vào sản xuất.", img: "/images/banners/logo-print.jpg", Icon: BadgeCheck, from: "#3d6291", to: "#152a46" },
  { t: "Sản xuất tại xưởng", d: "Đúc vỏ ABS nguyên sinh, ghép xốp EPS, sơn và in theo yêu cầu. Mỗi lô kiểm tra trước khi dán tem CR.", img: "/images/banners/workshop.jpg", Icon: Factory, from: "#35847c", to: "#0c3f3b" },
  { t: "Giao hàng toàn quốc", d: "Đóng gói theo lô và giao đến nơi bạn ở trên cả nước. Thời gian và phí giao xác nhận khi chốt đơn.", img: "/images/banners/delivery.jpg", Icon: Truck, from: "#c9761f", to: "#7a3d0a" },
];

/** Bốn bước đặt in: thẻ màu xếp chồng dần khi cuộn (chỉ dùng CSS). */
export function ProcessChapter() {
  return (
    <section
      id="quy-trinh"
      aria-labelledby="quy-trinh-h"
      className="bg-[radial-gradient(70rem_40rem_at_12%_0%,rgba(226,71,74,.14),transparent_65%),radial-gradient(60rem_40rem_at_95%_40%,rgba(61,98,145,.16),transparent_65%),radial-gradient(60rem_40rem_at_30%_100%,rgba(53,132,124,.14),transparent_65%)] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
        <div className="mb-10 grid gap-6 lg:mb-14 lg:grid-cols-12 lg:items-end">
          <h2 id="quy-trinh-h" className="display-xl text-[clamp(2.7rem,6vw,5.4rem)] leading-[1.12]! lg:col-span-7">
            Từ logo đến chiếc nón <span className="text-signal">trên đầu</span>
          </h2>
          <div className="lg:col-span-5">
            <p className="text-[17px] leading-relaxed text-zinc-700">Đồng hành cùng doanh nghiệp: người nhận đơn, người thiết kế và người đứng máy đều ở cùng một xưởng.</p>
            <Link href="/#in-theo-yeu-cau" className="mt-5 inline-flex h-13 items-center gap-2 rounded-full bg-ink px-7 text-[15px] font-bold text-paper transition-colors hover:bg-signal">
              Xem cách đặt <ArrowUpRight className="h-5 w-5" />
            </Link>
          </div>
        </div>

        <ol>
          {STEPS.map(({ t, d, img, Icon, from, to }, i) => (
            <li key={t} className="mb-5 md:sticky md:mb-10" style={{ top: `${92 + i * 20}px` }}>
              <article className="group grid overflow-hidden rounded-[28px] text-paper shadow-[0_-10px_40px_-18px_rgba(27,26,28,.45)] md:h-[400px] md:grid-cols-2" style={{ background: `radial-gradient(120% 130% at 0% 0%, ${from} 0%, ${to} 70%)` }}>
                <div className="flex flex-col p-6 sm:p-10">
                  <div className="flex items-center justify-between">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><Icon className="h-7 w-7" /></span>
                    <span aria-hidden className="display-xl text-[84px] leading-none text-white/25 sm:text-[120px]">0{i + 1}</span>
                  </div>
                  <h3 className="font-display mt-6 text-[28px] font-semibold leading-tight sm:text-4xl md:mt-auto"><span className="sr-only">Bước {i + 1}: </span>{t}</h3>
                  <p className="mt-3 max-w-md text-[16px] leading-relaxed text-white/90">{d}</p>
                </div>
                <div className="relative order-first aspect-[16/9] md:order-none md:aspect-auto">
                  <Image src={img} alt="" fill sizes="(max-width:768px) 92vw, 600px" className="object-cover object-right transition-transform duration-700 group-hover:scale-105" />
                  <div aria-hidden className="absolute inset-0 hidden md:block" style={{ background: `linear-gradient(90deg, ${to} 0%, transparent 45%)` }} />
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
