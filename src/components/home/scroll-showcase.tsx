"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/db/schema";

const TONES = ["bg-signal text-white", "bg-hazard text-ink", "bg-paper text-ink", "bg-ink text-paper", "bg-signal text-white", "bg-hazard text-ink"];
const EASE = "cubic-bezier(.77,0,.18,1)";
const AUTOPLAY_MS = 3200;
const OPEN = 6; // độ rộng cánh đang mở so với cánh đóng (1)

const pad = (i: number) => String(i + 1).padStart(2, "0");

/** Thẻ xếp lưới cho điện thoại / máy tính bảng. */
function GridCard({ c, i }: { c: Category; i: number }) {
  return (
    <Link
      href={`/mu-bao-hiem/${c.slug}`}
      className={`group relative flex w-full flex-col overflow-hidden rounded-[1.75rem] border-2 border-ink p-5 shadow-[6px_6px_0_0_#1b1a1c] transition-[transform,box-shadow] duration-300 active:translate-y-0.5 sm:w-[calc(50%-12px)] sm:p-6 ${TONES[i % TONES.length]}`}
    >
      <div className="flex items-start justify-between">
        <span className="display-xl text-[clamp(2.6rem,9vw,4rem)] leading-none opacity-90">{pad(i)}</span>
        <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-current"><ArrowUpRight className="h-5 w-5" /></span>
      </div>
      {c.image && (
        <div className="relative my-4 aspect-[4/3] overflow-hidden rounded-2xl bg-white">
          <Image src={c.image} alt={c.name} fill sizes="(max-width:640px) 90vw, 45vw" className="object-contain p-3" />
        </div>
      )}
      <h3 className="display-xl text-[clamp(1.6rem,6vw,2.2rem)]">{c.shortName}</h3>
      <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed">{c.tldr}</p>
    </Link>
  );
}

/**
 * Máy tính: dãy "cánh cửa" ngang. Tự đóng–mở lần lượt; rê chuột / focus vào cánh nào thì dừng và mở cánh đó, các cánh còn lại thu hẹp.
 * Hiệu năng: chỉ animate grid-template-columns; nội dung trong cánh có kích thước cố định (đo bằng cqw) nên không bị reflow;
 * mỗi cánh `contain: layout paint`; tự dừng khi ra khỏi màn hình, khi tab ẩn, hoặc khi người dùng bật giảm chuyển động.
 */
function Doors({ cats }: { cats: Category[] }) {
  const n = cats.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || reduced || n < 2) return;
    const tick = () => { if (!document.hidden) setActive((a) => (a + 1) % n); };
    const id = window.setInterval(tick, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, visible, reduced, n]);

  const hover = useCallback((i: number) => { setActive(i); setPaused(true); }, []);
  const cols = cats.map((_, i) => (i === active ? `${OPEN}fr` : "1fr")).join(" ");
  const innerW = `calc(${((OPEN / (OPEN + n - 1)) * 100).toFixed(3)}cqw - 3.25rem)`;

  return (
    <div
      ref={rootRef}
      className="hidden h-[min(34rem,72vh)] gap-3 [container-type:inline-size] lg:grid"
      style={{ gridTemplateColumns: cols, transition: reduced ? "none" : `grid-template-columns 750ms ${EASE}` }}
      onPointerLeave={() => setPaused(false)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false); }}
    >
      {cats.map((c, i) => {
        const on = i === active;
        return (
          <Link
            key={c.slug}
            href={`/mu-bao-hiem/${c.slug}`}
            aria-label={`${c.name} — xem toàn bộ mẫu`}
            aria-current={on ? "true" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && hover(i)}
            onFocus={() => hover(i)}
            className={`relative min-w-0 overflow-hidden rounded-[1.75rem] border-2 border-ink [contain:layout_paint] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink ${TONES[i % TONES.length]}`}
            style={{ boxShadow: on ? "7px 7px 0 0 #1b1a1c" : "none", transition: reduced ? "none" : `box-shadow 500ms ${EASE}` }}
          >
            {/* cánh đóng: số + tên dọc */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-between py-6"
              style={{ opacity: on ? 0 : 1, transition: reduced ? "none" : `opacity ${on ? 160 : 420}ms ease ${on ? 0 : 320}ms` }}
              aria-hidden={on}
            >
              <span className="display-xl text-[2rem] leading-none opacity-90">{pad(i)}</span>
              <span className="display-xl [writing-mode:vertical-rl] rotate-180 text-[clamp(1.4rem,2vw,1.9rem)] whitespace-nowrap">{c.shortName}</span>
              <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-current"><ArrowUpRight className="h-4 w-4" /></span>
            </div>

            {/* cánh mở: nội dung có độ rộng cố định để không reflow khi cánh co giãn */}
            <div
              className="absolute left-0 top-0 flex h-full flex-col p-6"
              style={{ width: innerW, marginLeft: "0.25rem", opacity: on ? 1 : 0, transform: on ? "none" : "translateX(-12px)", transition: reduced ? "none" : `opacity ${on ? 450 : 140}ms ease ${on ? 280 : 0}ms, transform 600ms ${EASE} ${on ? 200 : 0}ms`, pointerEvents: on ? "auto" : "none" }}
              aria-hidden={!on}
            >
              <div className="flex items-start justify-between">
                <span className="display-xl text-[4rem] leading-none opacity-90">{pad(i)}</span>
                <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-current"><ArrowUpRight className="h-5 w-5" /></span>
              </div>
              {c.image && (
                <div className="relative my-4 min-h-0 flex-1 overflow-hidden rounded-2xl bg-white">
                  <Image src={c.image} alt={c.name} fill sizes="(min-width:1400px) 600px, 45vw" priority={i === 0} className="object-contain p-4" />
                </div>
              )}
              <h3 className="display-xl text-[clamp(1.8rem,2.6vw,2.4rem)]">{c.shortName}</h3>
              <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed">{c.tldr}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function ScrollShowcase({ categories }: { categories: Category[] }) {
  const cats = categories.filter((c) => c.image);
  return (
    <section aria-labelledby="chon-kieu" className="border-b-2 border-ink bg-paper-deep py-14 sm:py-20">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="chon-kieu" className="display-xl text-[clamp(2.6rem,6vw,5.5rem)]">Chọn kiểu mũ<br /><span className="text-signal">hợp với bạn</span></h2>
          <p className="max-w-xs text-[15px] leading-relaxed text-zinc-700">Rê chuột vào từng cánh để mở ra, bấm để xem toàn bộ mẫu của dòng mũ đó.</p>
        </div>
        <div className="mt-10">
          <Doors cats={cats} />
          <div className="flex flex-wrap justify-center gap-6 lg:hidden">
            {cats.map((c, i) => <GridCard key={c.slug} c={c} i={i} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
