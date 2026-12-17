"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, Gift, Glasses, HardHat, Baby, Printer, Bike, Shield } from "lucide-react";

type Slide = { img: string; tag: string; title: string; sub: string; href: string; cta: string; pos?: string };

const SLIDES: Slide[] = [
  { img: "/images/banners/fullface.jpg", tag: "Fullface", title: "Fullface ôm trọn đầu,\nvững cho đường dài", sub: "Vỏ nhựa ABS nguyên sinh, kính chống UV, tem hợp quy CR.", href: "/mu-bao-hiem/fullface", cta: "Xem Fullface" },
  { img: "/images/banners/logo-print.jpg", tag: "Doanh nghiệp", title: "Nhận in theo yêu cầu\ncho doanh nghiệp", sub: "Gửi mẫu và số lượng, xưởng tư vấn và báo thời gian cụ thể.", href: "/#in-theo-yeu-cau", cta: "Xem cách đặt" },
  { img: "/images/banners/kids.jpg", tag: "Trẻ em", title: "Mũ nhẹ, vừa vòng đầu,\nan toàn cho bé", sub: "Kiểu nửa đầu và 3/4 cho học sinh, có nhiều màu.", href: "/mu-bao-hiem/tre-em", cta: "Xem mũ trẻ em" },
  { img: "/images/banners/half.jpg", tag: "Nửa đầu", title: "Nửa đầu gọn nhẹ\ncho đi phố mỗi ngày", sub: "Thoáng, nhẹ, dễ phối màu theo thương hiệu.", href: "/mu-bao-hiem/nua-dau", cta: "Xem nửa đầu" },
  { img: "/images/banners/delivery.jpg", tag: "Giao hàng", title: "Giao mũ\ntoàn quốc", sub: "Thời gian và phí giao xác nhận khi đặt hàng.", href: "/lien-he", cta: "Hỏi phí giao" },
];

const SIDE: Slide[] = [
  { img: "/images/banners/gift.jpg", tag: "Quà tặng", title: "Mũ làm quà tặng", sub: "Kèm hộp quà riêng", href: "/lien-he", cta: "Xem ngay" },
  { img: "/images/banners/quality.jpg", tag: "Kiểm định", title: "Thử dây quai & độ bền", sub: "Mỗi lô đều kiểm tra", href: "/blog", cta: "Đọc cẩm nang" },
];

export function BannerCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(0);
  const go = useCallback((d: number) => setI((v) => (v + d + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    // Người dùng bật giảm chuyển động: không tự chuyển banner.
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go(1), 5500);
    return () => clearInterval(t);
  }, [paused, go]);

  const s = SLIDES[i];
  return (
    <MotionConfig reducedMotion="user">
    <section className="px-4 pt-10 sm:px-8 lg:pt-14" aria-roledescription="carousel" aria-label="Banner nổi bật">
      <div className="mx-auto grid max-w-[1400px] gap-4 lg:grid-cols-3">
        <div
          className="relative isolate overflow-clip rounded-[1.75rem] border border-zinc-200 bg-white lg:col-span-2"
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; setPaused(true); }}
          onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); setPaused(false); }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={s.img}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="grid min-h-[440px] sm:min-h-[380px] sm:grid-cols-[1.05fr_1fr] lg:min-h-[420px]"
            >
              <div className="relative order-first aspect-[16/9] overflow-hidden sm:order-last sm:aspect-auto">
                <motion.div className="absolute inset-0" initial={{ scale: 1 }} animate={{ scale: 1.06 }} transition={{ duration: 7, ease: "linear" }}><Image src={s.img} alt={s.title.replace(/\n/g, " ")} fill priority={i === 0} sizes="(max-width:640px) 92vw, (max-width:1024px) 46vw, 31vw" className="object-cover object-right" /></motion.div>
              </div>
              <div className="flex flex-col justify-center gap-3 px-6 pb-16 pt-6 sm:py-10 sm:pl-10 sm:pr-6 lg:pl-12">
                <span className="text-[14px] font-semibold text-red-700">{s.tag}</span>
                <h2 className="font-display max-w-lg whitespace-pre-line text-[clamp(1.7rem,2.9vw,2.6rem)] font-bold leading-[1.15]">{s.title}</h2>
                <p className="max-w-sm text-[15px] leading-relaxed text-zinc-600">{s.sub}</p>
                <Link href={s.href} className="group mt-2 inline-flex h-12 w-fit items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-bold text-paper transition-colors hover:bg-signal">
                  {s.cta} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="absolute bottom-2 left-6 z-10 flex items-center sm:left-10 lg:left-12">
            <button aria-label="Banner trước" onClick={() => go(-1)} className="-ml-3 grid h-11 w-11 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep">
              <ChevronLeft className="h-5 w-5" />
            </button>
            {SLIDES.map((x, n) => (
              <button key={x.img} aria-label={`Banner ${n + 1}`} aria-current={n === i} onClick={() => setI(n)} className="grid h-11 w-7 cursor-pointer place-items-center">
                <span className={`block h-2 rounded-full transition-all ${n === i ? "w-5 bg-ink" : "w-2 bg-zinc-300"}`} />
              </button>
            ))}
            <button aria-label="Banner sau" onClick={() => go(1)} className="grid h-11 w-11 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          {SIDE.map((t) => (
            <Link key={t.title} href={t.href} className="group flex flex-col overflow-clip rounded-[1.5rem] border border-zinc-200 bg-white transition-[border-color,box-shadow] duration-300 hover:border-zinc-400 hover:shadow-[0_18px_40px_-24px_rgba(27,26,28,.5)] lg:flex-row">
              <span className="relative block aspect-[16/10] shrink-0 overflow-hidden lg:aspect-auto lg:w-[44%]">
                <Image src={t.img} alt="" fill sizes="(max-width:1024px) 46vw, 15vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              </span>
              <span className="flex flex-1 flex-col justify-center p-4 sm:p-5">
                <span className="text-[13px] font-semibold text-red-700">{t.tag}</span>
                <span className="font-display mt-1 text-[17px] font-bold leading-tight sm:text-[20px]">{t.title}</span>
                <span className="mt-1 text-[13px] text-zinc-600 sm:text-[14px]">{t.sub}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
    </MotionConfig>
  );
}

const QUICK = [
  { l: "Fullface", href: "/mu-bao-hiem/fullface", Icon: Bike },
  { l: "Nửa đầu 1/2", href: "/mu-bao-hiem/nua-dau", Icon: HardHat },
  { l: "3/4 đầu", href: "/mu-bao-hiem/ba-phan-tu", Icon: Shield },
  { l: "Kính âm", href: "/mu-bao-hiem/kinh-am", Icon: Glasses },
  { l: "Trẻ em", href: "/mu-bao-hiem/tre-em", Icon: Baby },
  { l: "Quà tặng", href: "/lien-he", Icon: Gift },
  { l: "Cách đặt in", href: "/#in-theo-yeu-cau", Icon: Printer },
  { l: "Cẩm nang", href: "/blog", Icon: BookOpen },
];

export function QuickLinks() {
  return (
    <section className="px-4 py-6 sm:px-8" aria-label="Danh mục nhanh">
      <ul className="mx-auto flex max-w-[1400px] snap-x gap-2.5 overflow-x-auto pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-8 lg:overflow-visible">
        {QUICK.map((q) => (
          <li key={q.l} className="shrink-0 snap-start">
            <Link href={q.href} className="group flex h-full min-h-11 w-[104px] flex-col items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-4 text-center text-[13px] font-semibold transition-colors hover:border-ink lg:w-auto">
              <q.Icon className="h-7 w-7 text-zinc-700 transition-colors group-hover:text-signal" strokeWidth={1.6} aria-hidden />
              {q.l}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
