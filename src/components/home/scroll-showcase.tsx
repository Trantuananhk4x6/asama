"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/db/schema";

const TONES = ["bg-signal text-white", "bg-hazard text-ink", "bg-paper text-ink", "bg-ink text-paper", "bg-signal text-white", "bg-hazard text-ink"];
const EASE = "cubic-bezier(.77,0,.18,1)";
const AUTOPLAY_MS = 3500;
const OPEN = 6; // độ rộng cánh đang mở so với cánh đóng (1)

/** Hiện lần lượt từng lớp khi cánh mở (chỉ transform + opacity). */
const rise = (on: boolean, delay: number, reduced: boolean) => ({
  opacity: on ? 1 : 0,
  transform: on ? "none" : "translateY(18px)",
  transition: reduced ? "none" : `opacity 500ms ease ${on ? 320 + delay : 0}ms, transform 700ms ${EASE} ${on ? 320 + delay : 0}ms`,
});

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
  const raf = useRef(0);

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
            onPointerMove={(e) => {
              if (!on || e.pointerType !== "mouse") return;
              const el = e.currentTarget, r = el.getBoundingClientRect(), x = e.clientX, y = e.clientY;
              cancelAnimationFrame(raf.current);
              raf.current = requestAnimationFrame(() => {
                el.style.setProperty("--px", (((x - r.left) / r.width) * 2 - 1).toFixed(3));
                el.style.setProperty("--py", (((y - r.top) / r.height) * 2 - 1).toFixed(3));
              });
            }}
            onPointerLeave={(e) => { e.currentTarget.style.setProperty("--px", "0"); e.currentTarget.style.setProperty("--py", "0"); }}
            className={`group/door relative min-w-0 overflow-hidden rounded-[1.75rem] border-2 border-ink [contain:layout_paint] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink ${TONES[i % TONES.length]}`}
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
              style={{ width: innerW, marginLeft: "0.25rem", opacity: on ? 1 : 0, transition: reduced ? "none" : `opacity ${on ? 450 : 140}ms ease ${on ? 260 : 0}ms`, pointerEvents: on ? "auto" : "none" }}
              aria-hidden={!on}
            >
              <div className="relative flex items-start justify-between" style={rise(on, 0, reduced)}>
                <span className="display-xl text-[4rem] leading-none opacity-90">{pad(i)}</span>
                <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-current transition-transform duration-300 group-hover/door:rotate-45"><ArrowUpRight className="h-5 w-5" /></span>
              </div>

              {c.image && (
                <div className="relative my-4 min-h-0 flex-1 overflow-hidden rounded-2xl bg-white shadow-[inset_0_0_0_2px_rgba(27,26,28,.9)]" style={rise(on, 90, reduced)}>
                  {/* bóng đổ dưới mũ */}
                  <div aria-hidden className="absolute bottom-[9%] left-1/2 h-[7%] w-[46%] -translate-x-1/2 rounded-[50%] bg-ink/15 blur-xl" style={{ opacity: on ? 1 : 0, transform: `translateX(-50%) scale(${on ? 1 : 0.5})`, transition: reduced ? "none" : `opacity 600ms ease 420ms, transform 700ms ${EASE} 420ms` }} />
                  {/* mũ: bay vào, xoay nhẹ, nghiêng theo con trỏ */}
                  <div className="absolute inset-0" style={{ transform: "translate3d(calc(var(--px,0) * 14px), calc(var(--py,0) * 8px), 0) rotate(calc(var(--px,0) * 2.2deg))", transition: "transform 260ms ease-out" }}>
                    <div className="absolute inset-0" style={{ transform: on ? "none" : "scale(.82) translateY(26px) rotate(-6deg)", transition: reduced ? "none" : `transform 900ms ${EASE} ${on ? 300 : 0}ms` }}>
                      <Image src={c.image} alt={c.name} fill sizes="(min-width:1400px) 600px, 45vw" priority={i === 0} className="object-contain p-5 mix-blend-multiply" />
                    </div>
                  </div>
                </div>
              )}

              <h3 className="display-xl relative text-[clamp(1.8rem,2.6vw,2.4rem)]" style={rise(on, 200, reduced)}>{c.shortName}</h3>
              <p className="relative mt-2 line-clamp-2 text-[14px] leading-relaxed" style={rise(on, 270, reduced)}>{c.tldr}</p>

              {/* thanh thời gian tự chạy */}
              <span aria-hidden className="absolute inset-x-6 bottom-3 h-1 overflow-hidden rounded-full bg-current/20">
                {on && !reduced && (
                  <span key={`p${i}-${paused}`} className="block h-full origin-left rounded-full bg-current" style={paused ? { transform: "scaleX(1)", opacity: 0.35 } : { animation: `door-progress ${AUTOPLAY_MS}ms linear forwards` }} />
                )}
              </span>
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
