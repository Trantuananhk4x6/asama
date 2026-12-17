"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_THEMES } from "@/lib/category-theme";

const DESC: Record<string, string> = {
  "nua-dau": "Gọn nhẹ, thoáng, đi phố mỗi ngày",
  fullface: "Che trọn đầu và cằm, đi đường trường",
  "ba-phan-tu": "Kín tai và gáy, hợp đường dài",
  "kinh-am": "Kính giấu trong vỏ, kéo khi cần",
  "tre-em": "Form nhỏ, nhẹ cho bé",
  "xe-dap": "Nhiều khe gió, đạp xe và đi dạo",
  "phu-kien": "Kính thay thế, nâng cấp mũ",
};
// Hai ô đầu lớn hơn để khối có nhịp
const SPAN = ["lg:col-span-6", "lg:col-span-6", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-6", "lg:col-span-6"];
/** Trang chủ đã có kệ riêng, trang đặt hàng không nên kéo khách đi chỗ khác. */
const HIDDEN = ["/", "/gio-hang"];

/** Bộ sưu tập theo dòng mũ, nằm cuối thân trang. */
export function CollectionGrid() {
  const pathname = usePathname();
  if (HIDDEN.includes(pathname)) return null;
  return (
    <section aria-labelledby="bo-suu-tap" className="bg-paper py-14 lg:py-20">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <h2 id="bo-suu-tap" className="display-xl mb-7 text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.15]!">Bộ sưu tập theo dòng mũ</h2>
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-12">
          {Object.keys(DESC).map((slug, i) => {
            const t = CATEGORY_THEMES[slug];
            return (
              <li key={slug} className={`${SPAN[i]} ${i === 6 ? "col-span-2" : ""}`}>
                <Link
                  href={`/mu-bao-hiem/${slug}`}
                  className="group relative flex h-full min-h-[210px] flex-col overflow-hidden rounded-3xl p-4 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_40px_-22px_rgba(27,26,28,.65)] sm:min-h-[250px] sm:p-6"
                  style={{ background: `radial-gradient(circle at 78% 70%, ${t.light} 0%, ${t.base} 62%)`, color: t.fg }}
                >
                  <span className="font-display relative z-10 text-[22px] font-semibold leading-tight sm:text-[32px]">{t.label}</span>
                  <span className="relative z-10 mt-1 max-w-[18ch] text-[13px] leading-snug opacity-90 sm:max-w-[24ch] sm:text-[15px]">{DESC[slug]}</span>
                  <span className="relative z-10 mt-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-current transition-transform group-hover:rotate-45"><ArrowUpRight className="h-5 w-5" /></span>
                  <Image src={t.img} alt="" width={360} height={360} className="pointer-events-none absolute -bottom-2 -right-3 h-auto w-[68%] max-w-[230px] drop-shadow-[0_14px_14px_rgba(0,0,0,.35)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
