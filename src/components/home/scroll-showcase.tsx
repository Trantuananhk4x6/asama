"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/db/schema";

const TONES = ["bg-signal text-white", "bg-hazard text-ink", "bg-paper text-ink", "bg-ink text-paper", "bg-signal text-white", "bg-hazard text-ink"];

function Card({ c, i }: { c: Category; i: number }) {
  const img = c.image;
  return (
    <Link href={`/mu-bao-hiem/${c.slug}`} className={`group relative flex h-full w-[82vw] shrink-0 flex-col justify-between overflow-hidden rounded-[2rem] border-2 border-ink p-6 sm:w-[46vw] lg:w-[34vw] lg:p-8 ${TONES[i % TONES.length]}`}>
      <div className="flex items-start justify-between">
        <span className="display-xl text-[clamp(3.5rem,8vw,7rem)] opacity-90">{String(i + 1).padStart(2, "0")}</span>
        <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-current transition-transform group-hover:rotate-45"><ArrowUpRight className="h-5 w-5" /></span>
      </div>
      {img && (
        <div className="relative my-2 min-h-0 flex-1 overflow-hidden rounded-3xl">
          <Image src={img} alt={c.name} fill sizes="(max-width:640px) 80vw, 34vw" className="bg-white object-contain p-2 transition-transform duration-700 group-hover:scale-105" />
        </div>
      )}
      <div>
        <h3 className="display-xl text-[clamp(1.8rem,3.2vw,2.8rem)]">{c.shortName}</h3>
        <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed opacity-100">{c.tldr}</p>
      </div>
    </Link>
  );
}

/** Cuộn dọc → trượt ngang: các dòng mũ chạy qua màn hình khi cuộn (máy tính); vuốt ngang trên điện thoại. */
export function ScrollShowcase({ categories }: { categories: Category[] }) {
  const cats = categories.filter((c) => c.image);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0vw", `-${Math.max(0, cats.length * 34 + (cats.length - 1) * 1.7 - 92).toFixed(1)}vw`]);
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section aria-labelledby="chon-kieu" className="border-b-2 border-ink bg-paper-deep">
      {/* desktop: sticky + trượt ngang theo cuộn */}
      <div ref={ref} className="relative hidden lg:block" style={{ height: `${cats.length * 70}vh` }}>
        <div className="sticky top-0 flex h-screen flex-col justify-center gap-8 overflow-hidden py-10">
          <div className="mx-auto flex w-full max-w-[1400px] items-end justify-between gap-6 px-8">
            <h2 id="chon-kieu" className="display-xl text-[clamp(3rem,6.5vw,6rem)]">Chọn kiểu mũ<br /><span className="text-signal">hợp với bạn</span></h2>
            <p className="max-w-xs text-[15px] leading-relaxed text-zinc-700">Cuộn xuống để xem từng dòng. Bấm vào thẻ để vào danh mục.</p>
          </div>
          <motion.div style={{ x }} className="flex h-[58vh] gap-6 pl-8 will-change-transform">
            {cats.map((c, i) => <Card key={c.slug} c={c} i={i} />)}
          </motion.div>
          <div className="mx-auto h-1 w-full max-w-[1400px] px-8"><div className="h-full w-full rounded-full bg-ink/15"><motion.div style={{ width: bar }} className="h-full rounded-full bg-signal" /></div></div>
        </div>
      </div>

      {/* mobile / tablet: vuốt ngang */}
      <div className="py-14 lg:hidden">
        <div className="px-4 sm:px-8">
          <h2 className="display-xl text-[clamp(2.6rem,11vw,4.5rem)]">Chọn kiểu mũ<br /><span className="text-signal">hợp với bạn</span></h2>
        </div>
        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:px-8 [scrollbar-width:none]">
          {cats.map((c, i) => <div key={c.slug} className="flex h-[30rem] snap-center"><Card c={c} i={i} /></div>)}
        </div>
      </div>
    </section>
  );
}
