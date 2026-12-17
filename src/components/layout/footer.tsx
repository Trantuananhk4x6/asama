import Link from "next/link";
import { MapPin, Phone, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { FinalCta } from "@/components/home/final-cta";
import { SITE_CONFIG } from "@/lib/site-config";

const COLS = [
  {
    title: "Sản phẩm",
    links: [
      ["Kính âm", "/mu-bao-hiem/kinh-am"],
      ["Nửa đầu 1/2", "/mu-bao-hiem/nua-dau"],
      ["3/4 đầu", "/mu-bao-hiem/ba-phan-tu"],
      ["Fullface", "/mu-bao-hiem/fullface"],
      ["Trẻ em", "/mu-bao-hiem/tre-em"],
    ],
  },
  {
    title: "Doanh nghiệp",
    links: [
      ["Nhận in theo yêu cầu cho doanh nghiệp", "/lien-he"],
      ["Cách đặt in theo yêu cầu", "/#in-theo-yeu-cau"],
      ["Quy trình sản xuất", "/#quy-trinh"],
      ["Khu vực Đồng Nai", "/khu-vuc"],
      ["Liên hệ & nhận tư vấn", "/lien-he"],
    ],
  },
  {
    title: "Kiến thức",
    links: [
      ["Cẩm nang mũ bảo hiểm", "/blog/cam-nang-mu-bao-hiem"],
      ["Cách chọn size", "/blog/cach-chon-size-mu-bao-hiem"],
      ["Kiểm tra tem CR thật", "/blog/cach-kiem-tra-tem-cr-that-gia"],
      ["Tất cả bài viết", "/blog"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <FinalCta />

      <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 sm:px-8 md:grid-cols-12 md:gap-12">
        <div className="col-span-2 space-y-5 md:col-span-6">
          <div className="inline-block rounded-2xl bg-paper px-4 py-2.5">
            <BrandLogo />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-paper/80">Giao mũ toàn quốc, đồng hành cùng doanh nghiệp: mũ nhựa ABS nguyên sinh, tem hợp quy CR, bán lẻ và in theo yêu cầu.</p>
          <ul className="space-y-2.5 text-sm text-paper/75">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-paper/60" />
              Địa chỉ xưởng: {SITE_CONFIG.address.full}
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-paper/60" />
              {SITE_CONFIG.hotlinePrimary} — {SITE_CONFIG.hotlineSecondary}
            </li>
          </ul>
        </div>

        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title} className={`md:col-span-2 ${c.title === "Doanh nghiệp" ? "max-md:order-last max-md:col-span-2" : ""}`}>
            <h3 className="mb-2 text-[14px] font-semibold text-paper/60">{c.title}</h3>
            <ul className="text-[15px]">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="flex min-h-11 items-center py-1 leading-snug text-paper/85 hover:text-white">
                    <span className="link-draw">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-paper/15">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-[13px] text-paper/65 sm:px-8">
          <span>
            © {new Date().getFullYear()} {SITE_CONFIG.legalName}. Sản phẩm đạt chuẩn QCVN 2:2021/BKHCN.
          </span>
          <span className="flex gap-4">
            {SITE_CONFIG.sameAs.slice(0, 3).map((u) => (
              <a key={u} href={u} target="_blank" rel="noopener noreferrer me" className="inline-flex min-h-11 items-center hover:text-white">
                {new URL(u).hostname.replace("www.", "").split(".")[0]}
              </a>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
