import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ALL_THEME, CATEGORY_THEMES, type CategoryTheme } from "@/lib/category-theme";

const LINEUP = ["tre-em", "kinh-am", "fullface"];

/** Đầu trang danh mục: cùng sân khấu màu với banner trang chủ, mỗi dòng mũ một màu. */
export function CategoryHero({
  theme, title, desc, count, crumbs, children,
}: {
  theme: CategoryTheme;
  title: string;
  desc: string;
  count?: number;
  crumbs: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section
      style={{ "--fg": theme.fg, "--stage": theme.base, background: `radial-gradient(circle at var(--sx) var(--sy), ${theme.light} 0%, ${theme.base} 52%)` } as CSSProperties}
      className="relative isolate overflow-hidden text-(--fg) [--sx:80%] [--sy:60%] lg:[--sx:76%] lg:[--sy:50%]"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 px-4 sm:px-8 lg:min-h-[360px] lg:grid-cols-12">
        <div className="relative z-10 pb-6 pt-6 lg:col-span-7 lg:flex lg:flex-col lg:justify-center lg:pb-10 lg:pt-8">
          {crumbs}
          <h1 className="display-xl mt-4 text-[clamp(2.7rem,6vw,5.4rem)] leading-[1.12]! text-balance">{title}</h1>
          <p className="mt-3 max-w-xl text-[16px] leading-relaxed sm:text-[17px]">{desc}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] font-bold">
            {count !== undefined && <span>{count} mẫu</span>}
            {children}
          </div>
        </div>
        <div className="relative h-[190px] sm:h-[260px] lg:col-span-5 lg:h-auto">
          <div aria-hidden className="absolute bottom-[4%] left-1/2 h-[10%] w-[56%] -translate-x-1/2 rounded-[50%] bg-black/35 blur-xl" />
          {theme.img ? (
            <Image src={theme.img} alt="" fill priority sizes="(max-width:1024px) 90vw, 40vw" className="object-contain object-bottom py-3 lg:py-6" />
          ) : (
            LINEUP.map((s, i) => (
              <Image
                key={s}
                src={CATEGORY_THEMES[s].img}
                alt=""
                width={420}
                height={420}
                priority
                className={`absolute bottom-3 h-auto lg:bottom-8 ${["left-0 w-[40%]", "right-0 w-[40%]", "left-1/2 z-10 w-[48%] -translate-x-1/2"][i]}`}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
}

/** Dải chuyển nhanh giữa các dòng mũ. */
export function CategorySwitch({ categories, counts, current }: { categories: { slug: string }[]; counts: Record<string, number>; current?: string }) {
  const items = [{ slug: "" }, ...categories.filter((c) => counts[c.slug])];
  return (
    <nav aria-label="Các dòng mũ" className="border-b border-zinc-200 bg-white">
      <ul className="mx-auto flex max-w-[1400px] gap-2 overflow-x-auto px-4 py-3 sm:gap-3 sm:px-8 lg:justify-between">
        {items.map(({ slug }) => {
          const t = slug ? CATEGORY_THEMES[slug] ?? ALL_THEME : ALL_THEME;
          const on = (current ?? "") === slug;
          return (
            <li key={slug} className="shrink-0">
              <Link
                href={slug ? `/mu-bao-hiem/${slug}` : "/mu-bao-hiem"}
                aria-current={on ? "page" : undefined}
                className={`group flex items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 text-[14px] font-semibold transition-colors ${on ? "border-ink bg-ink text-paper" : "border-zinc-200 hover:border-ink"}`}
              >
                <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-full" style={{ background: t.base }}>
                  {t.img
                    ? <Image src={t.img} alt="" fill sizes="40px" className="scale-[.84] object-contain transition-transform duration-300 group-hover:scale-95" />
                    : <span aria-hidden className="h-0 w-0 border-x-[8px] border-b-[14px] border-x-transparent border-b-signal" />}
                </span>
                <span className="whitespace-nowrap">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
