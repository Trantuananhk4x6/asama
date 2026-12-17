"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Pause, Phone, Play } from "lucide-react";
import { Burst, Callouts, ENTRANCES, GONE, REST, Sheen, type Entrance, type Spot } from "@/components/home/hero-stage";
import { SITE_CONFIG } from "@/lib/site-config";

type Model = {
  name: string;
  desc: string;
  href: string;
  img: string;
  alt: string;
  /** Màu sân khấu: vùng sáng sau mũ, màu chính, màu chữ. */
  light: string;
  base: string;
  fg: string;
  entrance: Entrance;
  /** Giây: lúc mũ vừa chạm chỗ, để vòng sáng và vệt sáng nổ đúng nhịp. */
  land: number;
  spots: Spot[];
};

const PAPER = "#faf8f5";
const INK = "#1b1a1c";

/** Mỗi dòng mũ một màu sân khấu, chọn để màu mũ nổi hẳn lên. */
const MODELS: Model[] = [
  { name: "Kính âm", desc: "Kính ẩn trong vỏ, kéo xuống khi cần.", href: "/mu-bao-hiem/kinh-am", img: "/images/hero/visor-navy.webp", alt: "Mũ bảo hiểm nửa đầu kính âm màu xanh navy", light: "#e2474a", base: "#bf1f26", fg: PAPER, entrance: "drop", land: 0.5, spots: [{ x: 25, y: 52, text: "Kính kéo xuống khi cần", side: "left" }, { x: 60, y: 8, text: "Khe thông gió", side: "right" }] },
  { name: "Nửa đầu", desc: "Gọn nhẹ, thoáng, hợp đi phố mỗi ngày.", href: "/mu-bao-hiem/nua-dau", img: "/images/hero/half-red.webp", alt: "Mũ bảo hiểm nửa đầu màu đỏ bóng", light: "#3d6291", base: "#1c3557", fg: PAPER, entrance: "turn", land: 0.6, spots: [{ x: 14, y: 36, text: "Lưỡi trai che nắng", side: "left" }, { x: 63, y: 92, text: "Quai có khóa cài", side: "right" }] },
  { name: "3/4 đầu", desc: "Che tai và gáy, kính dài chắn gió.", href: "/mu-bao-hiem/ba-phan-tu", img: "/images/hero/three-quarter-clear.webp", alt: "Mũ bảo hiểm 3/4 màu trắng có kính trong", light: "#35847c", base: "#12544f", fg: PAPER, entrance: "roll", land: 0.75, spots: [{ x: 10, y: 60, text: "Kính dài chắn gió", side: "left" }, { x: 86, y: 74, text: "Che tai và gáy", side: "right" }] },
  { name: "Fullface", desc: "Bảo vệ trọn đầu, thái dương và cằm.", href: "/mu-bao-hiem/fullface", img: "/images/hero/fullface-black.webp", alt: "Mũ bảo hiểm fullface màu đen viền đỏ", light: "#f7eee0", base: "#dccbb2", fg: INK, entrance: "rush", land: 0.45, spots: [{ x: 16, y: 46, text: "Kính chắn gió", side: "left" }, { x: 14, y: 82, text: "Che trọn cằm", side: "left" }] },
  { name: "Trẻ em", desc: "Form nhỏ, nhẹ, vừa vòng đầu của bé.", href: "/mu-bao-hiem/tre-em", img: "/images/hero/kids-yellow.webp", alt: "Mũ bảo hiểm trẻ em màu vàng viền đỏ", light: "#3b88c6", base: "#155a94", fg: PAPER, entrance: "hop", land: 0.8, spots: [{ x: 16, y: 38, text: "Form nhỏ, nhẹ", side: "left" }, { x: 47, y: 93, text: "Quai mềm", side: "right" }] },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const STEP_MS = 5000;

const stageBg = (m: Model) => `radial-gradient(circle at var(--sx) var(--sy), ${m.light} 0%, ${m.base} 52%)`;

/** Hero sân khấu màu: chọn một dòng mũ thì màu nền loang ra từ chiếc mũ. */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduced = mounted && !!prefersReduced;
  const [{ active, prev }, setStage] = useState({ active: 0, prev: 0 });
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false);
  const [loadAll, setLoadAll] = useState(false);

  const show = (n: number) =>
    setStage((s) => (s.active === n ? s : { active: n, prev: s.active }));
  const pick = (n: number) => {
    setPlaying(false);
    show((n + MODELS.length) % MODELS.length);
  };

  // Các mũ còn lại chỉ tải sau khi trang đã hiện, không tranh băng thông với ảnh đầu.
  useEffect(() => {
    const t = setTimeout(() => setLoadAll(true), 1200);
    return () => clearTimeout(t);
  }, []);

  // Tự giới thiệu đúng một vòng rồi dừng ở mẫu đầu; rê chuột hoặc focus thì tạm dừng, tự chọn thì dừng hẳn.
  useEffect(() => {
    if (!playing || hold || reduced) return;
    const t = setTimeout(() => {
      const next = (active + 1) % MODELS.length;
      show(next);
      if (next === 0) setPlaying(false);
    }, STEP_MS);
    return () => clearTimeout(t);
  }, [playing, hold, reduced, active]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const helmetY = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "14%"]);
  const mx = useSpring(useMotionValue(0), { stiffness: 110, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 110, damping: 18 });
  const rotateY = useTransform(mx, [-0.5, 0.5], [-14, 14]);
  const rotateX = useTransform(my, [-0.5, 0.5], [9, -9]);

  const m = MODELS[active];
  /** Lần hiện đầu tiên, hoặc khách chọn giảm chuyển động: không chạy màn ra sân khấu. */
  const still = active === prev || !!reduced;
  const tel = `tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`;

  return (
    <section
      ref={ref}
      aria-label="Giới thiệu các dòng mũ bảo hiểm"
      style={{ "--fg": m.fg, "--stage": m.base, background: stageBg(MODELS[prev]) } as CSSProperties}
      className="relative isolate overflow-hidden text-(--fg) transition-colors duration-500 [--sx:50%] [--sy:38%] lg:[--sx:73%] lg:[--sy:44%]"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <motion.div
        key={active}
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: stageBg(m) }}
        initial={active === prev || reduced ? false : { clipPath: "circle(0% at var(--sx) var(--sy))" }}
        animate={{ clipPath: "circle(150% at var(--sx) var(--sy))" }}
        transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
      />

      <div className="mx-auto grid max-w-[1400px] px-4 pb-8 pt-7 sm:px-8 lg:min-h-[min(calc(100svh-100px),820px)] lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr_auto] lg:pb-7 lg:pt-6">
        <h1 className="display-xl relative z-10 text-[clamp(3.2rem,15.4vw,7rem)] leading-[1.14]! lg:col-span-7 lg:row-start-2 lg:text-[clamp(5rem,8.4vw,8.4rem)]">
          {["Nón bảo hiểm", "Đồng Nai"].map((line, li) => (
            // pt/-mt chừa chỗ cho dấu tiếng Việt (Ể, Ồ) để mặt nạ không cắt mất dấu
            <span key={line} className="-mt-[0.2em] block overflow-hidden pt-[0.2em]">
              <motion.span
                className="block"
                initial={{ y: "130%" }}
                animate={{ y: 0 }}
                transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.1 + li * 0.12, ease: EASE }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        {/* sân khấu mũ */}
        <div
          className="relative mx-auto mt-3 aspect-square w-full max-w-[280px] sm:max-w-[420px] lg:col-span-5 lg:col-start-8 lg:row-span-4 lg:row-start-1 lg:aspect-auto lg:h-full lg:mt-0 lg:min-h-[400px] lg:max-w-none"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse" || reduced) return;
            const r = e.currentTarget.getBoundingClientRect();
            mx.set((e.clientX - r.left) / r.width - 0.5);
            my.set((e.clientY - r.top) / r.height - 0.5);
          }}
          onPointerLeave={() => { mx.set(0); my.set(0); }}
        >
          <motion.div
            key={`bong${active}`}
            aria-hidden
            className="absolute bottom-[1%] left-1/2 h-[9%] w-[62%] rounded-[50%] bg-black/45 blur-xl"
            style={{ x: "-50%" }}
            initial={still ? false : { scaleX: 0.3, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: still ? 0 : m.land * 0.7, ease: "easeOut" }}
          />
          <motion.div
            style={{ y: helmetY, rotateX, rotateY, transformPerspective: 1100 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.3}
            onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 50) pick(active + (i.offset.x < 0 ? 1 : -1)); }}
            className="absolute inset-0 cursor-grab touch-pan-y [container-type:size] active:cursor-grabbing lg:-left-[6%] lg:-right-[2%]"
          >
            <div className="absolute bottom-0 left-1/2 aspect-square w-[min(100cqw,100cqh)] -translate-x-1/2 [perspective:1100px]">
              {!still && <Burst key={`no${active}`} wind={m.entrance === "roll" || m.entrance === "rush"} at={m.land} />}
              {MODELS.map((x, n) =>
                n === 0 || loadAll || n === active ? (
                  <motion.div
                    key={x.img}
                    aria-hidden={n !== active}
                    className="absolute inset-0"
                    initial={n === 0 ? { opacity: 1, scale: 0.86 } : { opacity: 0 }}
                    animate={
                      reduced ? { opacity: n === active ? 1 : 0, transition: { duration: 0 } }
                        : n !== active ? GONE
                          : still ? { ...REST, transition: { type: "spring", stiffness: 120, damping: 15 } }
                            : { ...REST, ...ENTRANCES[x.entrance] }
                    }
                  >
                    <Image src={x.img} alt={n === active ? x.alt : ""} fill priority={n === 0} draggable={false} sizes="(max-width:1024px) 420px, 46vw" className="pointer-events-none select-none object-contain object-bottom" />
                    {n === active && !still && <Sheen img={x.img} at={x.land + 0.25} />}
                  </motion.div>
                ) : null,
              )}
              {!reduced && <Callouts key={`chu${active}`} spots={m.spots} at={still ? 1 : m.land + 0.5} />}
            </div>
          </motion.div>
        </div>

        <div className="order-last mt-6 lg:order-none lg:col-span-6 lg:row-start-3 lg:mt-1">
          <p className="max-w-lg text-[16px] leading-relaxed sm:text-[18px]">
            <strong className="font-semibold">Giao mũ toàn quốc, đồng hành cùng doanh nghiệp.</strong> Mũ nhựa ABS nguyên sinh, dán tem CR chuẩn QCVN, mua lẻ hoặc in logo theo yêu cầu.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/mu-bao-hiem" className="btn-pop group inline-flex h-14 items-center gap-2 rounded-full bg-(--fg) px-7 text-[16px] font-bold text-(--stage) transition-colors duration-500">
              Xem mũ bảo hiểm <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <a href={tel} className="inline-flex h-14 items-center gap-2 rounded-full border-2 border-current px-6 text-[16px] font-bold transition-colors hover:bg-(--fg) hover:text-(--stage)">
              <Phone className="h-5 w-5" /> {SITE_CONFIG.hotlinePrimary}
            </a>
          </div>
        </div>

        {/* chọn dòng mũ */}
        <div className="mt-5 flex flex-col items-center gap-3 lg:flex-row lg:items-end lg:gap-8 lg:col-span-12 lg:row-start-5 lg:mt-7">
          <div role="group" aria-label="Chọn dòng mũ" className="grid w-full grid-cols-5 gap-1 sm:w-auto sm:gap-4">
            {MODELS.map((x, n) => (
              <button key={x.name} type="button" aria-pressed={n === active} onClick={() => pick(n)} className="group flex cursor-pointer flex-col items-center gap-2 rounded-2xl text-[13px] font-bold focus-visible:outline-(--fg) sm:w-[84px] sm:text-[14px]">
                <span
                  style={{ background: x.light }}
                  className={`relative block h-14 w-14 rounded-full border-2 transition-[border-color,transform] duration-300 sm:h-16 sm:w-16 ${n === active ? "scale-105 border-(--fg)" : "border-(--fg)/35 group-hover:border-(--fg)"}`}
                >
                  <Image src={x.img} alt="" fill sizes="80px" className="scale-[0.82] object-contain transition-transform duration-300 group-hover:scale-100" />
                </span>
                <span className={`whitespace-nowrap border-b-2 pb-0.5 ${n === active ? "border-current" : "border-transparent"}`}>{x.name}</span>
              </button>
            ))}
          </div>
          <div className="pb-1">
            <p className="hidden text-[15px] lg:block">{m.desc}</p>
            <div className="mt-1 flex items-center gap-4">
              <Link href={m.href} className="group inline-flex items-center gap-1.5 text-[16px] font-bold">
                <span className="link-draw">Xem mũ {m.name.toLowerCase()}</span> <ArrowUpRight className="h-5 w-5" />
              </Link>
              {!reduced && (
                <button type="button" onClick={() => setPlaying((v) => !v)} aria-label={playing ? "Dừng tự chuyển mẫu mũ" : "Tự chuyển mẫu mũ"} className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-(--fg)/50 transition-colors hover:border-(--fg)">
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
