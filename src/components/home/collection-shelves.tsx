import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category, Product } from "@/db/schema";
import { ProductCard } from "@/components/product/product-card";
import { themeOf } from "@/lib/category-theme";

const ORDER = ["nua-dau", "ba-phan-tu", "fullface", "kinh-am", "tre-em", "xe-dap"];

/** Trang chủ: mỗi dòng mũ một kệ, tấm bìa màu bên trái và hàng mẫu cuộn ngang. */
export function CollectionShelves({ categories, products, counts }: { categories: Category[]; products: Product[]; counts: Record<string, number> }) {
  return (
    <div className="space-y-6 lg:space-y-8">
      {ORDER.map((slug) => {
        const cat = categories.find((c) => c.slug === slug);
        const items = products.filter((p) => p.categorySlug === slug);
        if (!cat || !items.length) return null;
        const t = themeOf(slug);
        return (
          <section key={slug} aria-label={cat.name} className="grid gap-3 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-5">
            <Link href={`/mu-bao-hiem/${slug}`} className="group relative flex min-h-[190px] flex-col overflow-hidden rounded-3xl p-5 lg:min-h-full" style={{ background: `radial-gradient(circle at 60% 72%, ${t.light} 0%, ${t.base} 65%)`, color: t.fg }}>
              <h3 className="font-display relative z-10 text-[30px] font-semibold leading-tight">{t.label}</h3>
              <p className="relative z-10 mt-1 text-[15px]">{counts[slug]} mẫu</p>
              <span className="relative z-10 mt-auto inline-flex w-fit items-center gap-1.5 rounded-full border border-current px-4 py-2 text-[14px] font-bold">Xem tất cả <ArrowUpRight className="h-4 w-4" /></span>
              <div className="pointer-events-none absolute inset-x-0 top-[34%] bottom-[22%] z-0 flex items-center justify-center lg:top-[26%] lg:bottom-[20%]">
                <Image src={t.img} alt="" width={360} height={360} className="h-full w-auto max-w-[78%] object-contain drop-shadow-[0_14px_14px_rgba(0,0,0,.35)] transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105" />
              </div>
              </Link>
            <ul className="flex snap-x gap-3 overflow-x-auto pb-3 sm:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {items.map((p) => (
                <li key={p.slug} className="w-[46vw] shrink-0 snap-start sm:w-[240px]"><ProductCard product={p} /></li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
