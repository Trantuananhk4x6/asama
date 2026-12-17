import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight, Phone, ShieldCheck, Palette, Factory, BadgeCheck } from "lucide-react";
import { CATEGORY_THEMES } from "@/lib/category-theme";
import { SITE_CONFIG } from "@/lib/site-config";

const tel = `tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`;

type Stage = keyof typeof CATEGORY_THEMES;

/** Đầu trang nội dung: cùng sân khấu màu với banner trang chủ và trang danh mục. */
export function PageHero({
  eyebrow,
  title,
  tldr,
  stage = "fullface",
  crumbs,
  children,
}: {
  eyebrow: string;
  title: string;
  tldr?: string;
  /** Màu sân khấu và mũ lấy theo một dòng mũ. */
  stage?: Stage;
  crumbs?: ReactNode;
  children?: ReactNode;
}) {
  const t = CATEGORY_THEMES[stage];
  return (
    <section
      style={{ background: `radial-gradient(circle at var(--sx) var(--sy), ${t.light} 0%, ${t.base} 55%)`, color: t.fg } as CSSProperties}
      className="relative isolate overflow-hidden [--sx:88%] [--sy:96%] lg:[--sx:82%] lg:[--sy:56%]"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 px-4 sm:px-8 lg:min-h-[340px] lg:grid-cols-12">
        <div className="relative z-10 pb-4 pt-6 lg:col-span-8 lg:flex lg:flex-col lg:justify-center lg:pb-10 lg:pt-8">
          {crumbs}
          <p className="mt-6 text-[15px] font-semibold opacity-90">{eyebrow}</p>
          <h1 className="display-xl mt-2 max-w-4xl text-[clamp(2.3rem,5vw,4.4rem)] leading-[1.14]! text-balance">{title}</h1>
          {tldr && <p className="mt-4 max-w-2xl text-[16px] leading-relaxed sm:text-[17px]">{tldr}</p>}
          {children && <div className="mt-6">{children}</div>}
        </div>
        <div className="relative -mt-2 h-[150px] sm:h-[200px] lg:col-span-4 lg:mt-0 lg:h-auto">
          <div aria-hidden className="absolute bottom-[5%] left-1/2 h-[10%] w-[50%] -translate-x-1/2 rounded-[50%] bg-black/30 blur-xl" />
          <Image src={t.img} alt="" fill priority sizes="(max-width:1024px) 60vw, 30vw" className="object-contain object-bottom py-3 lg:py-8" />
        </div>
      </div>
    </section>
  );
}

/** Khối giới thiệu ngắn: ảnh thật của xưởng + chữ trên nền sáng; dùng lại ở nhiều trang. */
export function PromoBanner({
  image = "/images/banners/logo-print.jpg",
  eyebrow = "Đơn doanh nghiệp",
  title = "Nhận in theo yêu cầu\ncho doanh nghiệp.",
  body = "Gửi logo, màu và số lượng. Xưởng tư vấn kiểu mũ, báo giá và thời gian làm cụ thể cho đơn của bạn.",
  cta = { label: "Gửi yêu cầu", href: "/lien-he" },
  reverse = false,
}: {
  cta?: { label: string; href: string };
  image?: string;
  eyebrow?: string;
  title?: string;
  body?: string;
  /** Đặt ảnh bên trái. */
  reverse?: boolean;
}) {
  return (
    <section className="px-4 py-12 sm:px-8 lg:py-16">
      <div className="mx-auto grid max-w-[1400px] overflow-clip rounded-[1.75rem] border border-zinc-200 bg-white md:grid-cols-2">
        <div className={`relative aspect-[16/10] md:aspect-auto md:min-h-[340px] ${reverse ? "" : "md:order-last"}`}>
          <Image src={image} alt="" aria-hidden="true" fill sizes="(max-width:768px) 100vw, 700px" className="object-cover object-right" />
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
          <p className="mb-3 text-[14px] font-semibold text-red-700">{eyebrow}</p>
          <h2 className="font-display whitespace-pre-line text-[clamp(1.9rem,3.2vw,2.9rem)] font-bold leading-[1.15]">
            {title}
          </h2>
          <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-zinc-600">{body}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={cta.href}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-bold text-paper transition-colors hover:bg-signal"
            >
              {cta.label} <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <a
              href={tel}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-zinc-300 px-6 text-[15px] font-bold transition-colors hover:border-ink"
            >
              <Phone className="h-4 w-4" /> {SITE_CONFIG.hotlinePrimary}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const TRUST = [
  { Icon: ShieldCheck, t: "QCVN 2:2021/BKHCN", d: "Đạt quy chuẩn mũ bảo hiểm" },
  { Icon: BadgeCheck, t: "Tem hợp quy CR", d: "Dán trên từng chiếc" },
  { Icon: Palette, t: "Tư vấn trực tiếp", d: "Chọn kiểu mũ, size, màu" },
  { Icon: Factory, t: "Giao toàn quốc", d: "Thời gian xác nhận khi đặt" },
];

export function TrustBar() {
  return (
    <section className="border-b border-zinc-200 bg-white" aria-label="Cam kết của xưởng">
      <ul className="mx-auto grid max-w-[1400px] grid-cols-2 gap-x-4 px-4 sm:px-8 lg:grid-cols-4">
        {TRUST.map(({ Icon, t, d }) => (
          <li key={t} className="flex items-center gap-3 py-4">
            <Icon className="h-6 w-6 shrink-0 text-signal sm:h-7 sm:w-7" strokeWidth={1.8} />
            <div>
              <p className="font-display text-[14px] font-semibold leading-tight sm:text-[16px]">{t}</p>
              <p className="hidden text-[13px] text-zinc-600 sm:block">{d}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Hai banner lớn cạnh nhau: bán lẻ + in theo yêu cầu. */
export function BannerDuo() {
  const tiles = [
    {
      img: "/images/banners/workshop.jpg",
      tag: "Nơi sản xuất",
      title: "Mũ do xưởng làm",
      sub: "Từ đúc vỏ ABS đến dán tem CR",
      href: "/#quy-trinh",
      cta: "Xem quy trình",
    },
    {
      img: "/images/banners/logo-print.jpg",
      tag: "Doanh nghiệp",
      title: "Nhận in theo yêu cầu cho doanh nghiệp",
      sub: "Gửi mẫu và số lượng để được tư vấn",
      href: "/#in-theo-yeu-cau",
      cta: "Xem cách đặt",
    },
    {
      img: "/images/banners/gift.jpg",
      tag: "Quà tặng",
      title: "Mũ làm quà tặng cho đối tác, nhân viên",
      sub: "Cho đối tác, nhân viên, khách hàng",
      href: "/lien-he",
      cta: "Xem gói quà tặng",
    },
    {
      img: "/images/banners/delivery.jpg",
      tag: "Giao hàng",
      title: "Giao mũ toàn quốc",
      sub: "Thời gian giao xác nhận khi đặt hàng",
      href: "/lien-he",
      cta: "Hỏi phí giao",
    },
  ];
  return (
    <section className="px-4 py-12 sm:px-8 lg:py-16" aria-label="Banner nổi bật">
      <ul className="mx-auto grid max-w-[1400px] gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {tiles.map((t) => (
          <li key={t.title}>
            <Link
              href={t.href}
              className="group flex h-full flex-col overflow-clip rounded-2xl border border-zinc-200 bg-white transition-[border-color,box-shadow] duration-300 hover:border-zinc-400 hover:shadow-[0_18px_40px_-24px_rgba(27,26,28,.5)]"
            >
              <span className="relative block aspect-[16/10] overflow-hidden bg-paper-deep">
                <Image
                  src={t.img}
                  alt="" aria-hidden="true"
                  fill
                  sizes="(max-width:640px) 92vw, (max-width:1024px) 46vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </span>
              <span className="flex flex-1 flex-col p-5">
                <span className="text-[13px] font-semibold text-red-700">{t.tag}</span>
                <h3 className="font-display mt-1.5 text-[20px] font-bold leading-snug">{t.title}</h3>
                <span className="mt-1 text-[14px] leading-relaxed text-zinc-600">{t.sub}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[15px] font-bold">
                  <span className="link-draw">{t.cta}</span> <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Dải gợi ý mỏng, nền sáng, dùng giữa các khối. */
export function StripBanner({ text = "Doanh nghiệp gửi mẫu và số lượng — xưởng tư vấn và báo giá", href = "/#in-theo-yeu-cau", cta = "Xem cách đặt" }: { text?: string; href?: string; cta?: string }) {
  return (
    <section className="px-4 sm:px-8">
    <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-5 py-3 sm:px-6">
      <p className="flex items-center gap-2.5 text-[16px] font-semibold">
        <Factory aria-hidden className="h-5 w-5 shrink-0 text-red-700" strokeWidth={1.8} /> {text}
      </p>
      <Link href={href} className="inline-flex h-11 items-center gap-1.5 rounded-full px-1 text-[15px] font-bold">
        <span className="link-draw">{cta}</span> <ArrowUpRight className="h-4 w-4" />
      </Link>
    </div>
    </section>
  );
}
