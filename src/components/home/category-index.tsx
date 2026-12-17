"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/db/schema";
import { Reveal, WordReveal } from "@/components/ui/reveal";


export function CategoryIndex({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const [active, setActive] = useState(0);
  const cur = categories[active];

  return (
    <section className="border-b-2 border-ink bg-paper py-20 lg:py-28" aria-labelledby="danh-muc">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <h2 id="danh-muc" className="display-xl text-[clamp(2.6rem,5.2vw,4.6rem)]">
            <WordReveal text={"Chọn theo\nkiểu dáng"} />
          </h2>
          <Reveal className="max-w-xs text-sm leading-relaxed text-zinc-600">
            Mỗi dòng là một họ sản phẩm. Rê chuột (hoặc chạm) để xem nhanh, bấm để vào danh mục.
          </Reveal>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          <ul className="border-t-2 border-ink lg:col-span-7">
            {categories.map((c, i) => (
              <li key={c.slug} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                <Link
                  href={`/mu-bao-hiem/${c.slug}`}
                  className={`group relative flex items-center gap-5 border-b-2 border-ink px-2 py-5 transition-[padding,background-color] duration-300 sm:gap-8 sm:py-7 ${
                    i === active ? "bg-ink pl-6 text-paper" : "hover:pl-4"
                  }`}
                >
                  <span className={`font-display w-10 text-lg font-bold tabular-nums sm:w-14 sm:text-2xl ${i === active ? "text-[#ff6b6f]" : "text-red-700"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display flex-1 text-[clamp(1.2rem,2.2vw,1.8rem)] font-semibold leading-none">
                    {c.shortName}
                  </span>
                  <span className="hidden text-xs font-semibold opacity-70 sm:block">
                    {counts[c.slug] ?? 0} mẫu
                  </span>
                  <ArrowUpRight
                    className={`h-7 w-7 shrink-0 transition-transform duration-300 ${
                      i === active ? "rotate-45 text-hazard" : ""
                    }`}
                  />
                </Link>
              </li>
            ))}
          </ul>

          {/* Khung xem trước — dính khi cuộn */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-28">
              <div className="relative aspect-square overflow-hidden rounded-[2rem] border-2 border-ink bg-paper-deep">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={cur.slug}
                    initial={{ clipPath: "inset(0 0 100% 0)" }}
                    animate={{ clipPath: "inset(0 0 0% 0)" }}
                    exit={{ clipPath: "inset(100% 0 0 0)" }}
                    transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={cur.image}
                      alt={cur.name}
                      fill
                      sizes="40vw"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-zinc-700">{cur.description}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
