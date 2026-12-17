import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/db/schema";

const TONES = ["bg-signal text-white", "bg-hazard text-ink", "bg-paper text-ink", "bg-ink text-paper", "bg-signal text-white", "bg-hazard text-ink"];

function Card({ c, i }: { c: Category; i: number }) {
  return (
    <Link
      href={`/mu-bao-hiem/${c.slug}`}
      className={`group relative flex w-full flex-col overflow-hidden sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] rounded-[1.75rem] border-2 border-ink p-5 shadow-[6px_6px_0_0_#1b1a1c] transition-all duration-300 hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#1b1a1c] sm:p-6 ${TONES[i % TONES.length]}`}
    >
      <div className="flex items-start justify-between">
        <span className="display-xl text-[clamp(2.6rem,4.5vw,4rem)] leading-none opacity-90">{String(i + 1).padStart(2, "0")}</span>
        <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-current transition-transform duration-300 group-hover:rotate-45"><ArrowUpRight className="h-5 w-5" /></span>
      </div>
      {c.image && (
        <div className="relative my-4 aspect-[4/3] overflow-hidden rounded-2xl bg-white">
          <Image src={c.image} alt={c.name} fill sizes="(max-width:640px) 90vw, (max-width:1024px) 45vw, 30vw" className="object-contain p-3 transition-transform duration-500 group-hover:scale-105" />
        </div>
      )}
      <h3 className="display-xl text-[clamp(1.6rem,2.4vw,2.2rem)]">{c.shortName}</h3>
      <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed">{c.tldr}</p>
    </Link>
  );
}

/** Lưới danh mục tĩnh: cuộn bình thường, không trượt ngang, không chiếm cuộn trang. */
export function ScrollShowcase({ categories }: { categories: Category[] }) {
  const cats = categories.filter((c) => c.image);
  return (
    <section aria-labelledby="chon-kieu" className="border-b-2 border-ink bg-paper-deep py-14 sm:py-20">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="chon-kieu" className="display-xl text-[clamp(2.6rem,6vw,5.5rem)]">Chọn kiểu mũ<br /><span className="text-signal">hợp với bạn</span></h2>
          <p className="max-w-xs text-[15px] leading-relaxed text-zinc-700">Bấm vào thẻ để xem toàn bộ mẫu của từng dòng mũ.</p>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-6">
          {cats.map((c, i) => <Card key={c.slug} c={c} i={i} />)}
        </div>
      </div>
    </section>
  );
}
