"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/db/schema";
import { formatVND } from "@/lib/site-config";

type Found = { q: string; products: Product[]; total: number };

/** Gợi ý sản phẩm ngay khi gõ ở ô tìm kiếm đầu trang. */
export function SearchSuggest({ q, onPick }: { q: string; onPick: () => void }) {
  const [found, setFound] = useState<Found | null>(null);
  const term = q.trim();

  useEffect(() => {
    if (!term) { setFound(null); return; }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/catalog?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
        .then((d) => setFound({ q: term, ...d }))
        .catch(() => {});
    }, 180);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [term]);

  if (!term || !found) return null;
  if (!found.total) {
    return <p className="border-b border-zinc-200 px-5 py-4 text-[15px]">Không có mẫu nào khớp “{found.q}”. Thử mã mũ như A103 nhé.</p>;
  }
  return (
    <div className="border-b border-zinc-200">
      <ul className="max-h-[50vh] overflow-y-auto" data-lenis-prevent>
        {found.products.map((p) => {
          const img: string = JSON.parse(p.imagesJson || "[]")[0] || "/images/helmet-a152.jpg";
          return (
            <li key={p.slug}>
              <Link href={`/mu-bao-hiem/${p.categorySlug}/${p.slug}`} onClick={onPick} className="flex items-center gap-3 px-4 py-2 hover:bg-zinc-200/60 focus-visible:bg-zinc-200/60">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white"><Image src={img} alt="" fill sizes="56px" className="object-contain p-1" /></span>
                <span className="min-w-0 flex-1 text-[15px] font-semibold leading-snug">{p.name}</span>
                {p.price > 0 && <span className="text-[14px] font-bold">{formatVND(p.price)}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <Link href={`/mu-bao-hiem?q=${encodeURIComponent(found.q)}`} onClick={onPick} className="block px-5 py-3 text-[15px] font-bold text-signal hover:underline">
        Xem cả {found.total} mẫu
      </Link>
    </div>
  );
}
