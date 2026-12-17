"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/db/schema";
import { ProductCard } from "@/components/product/product-card";
import { useStore } from "@/components/providers/store-provider";

/** Lấy thẻ sản phẩm theo danh sách slug; trả null khi đang tải. */
export function useProducts(slugs: string[]): { products: Product[] | null; failed: boolean } {
  const key = slugs.join(",");
  const [res, setRes] = useState<{ products: Product[] | null; failed: boolean }>({ products: null, failed: false });
  useEffect(() => {
    if (!key) { setRes({ products: [], failed: false }); return; }
    const ctrl = new AbortController();
    fetch(`/api/catalog?slugs=${encodeURIComponent(key)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { products: Product[] }) => setRes({ products: d.products, failed: false }))
      .catch(() => { if (!ctrl.signal.aborted) setRes((p) => ({ ...p, failed: true })); });
    return () => ctrl.abort();
  }, [key]);
  return res;
}

/** Mẫu vừa xem, lưu trên máy khách; không có thì ẩn cả khối. */
export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const { recent } = useStore();
  const { products } = useProducts(recent.filter((s) => s !== exclude).slice(0, 8));
  if (!products?.length) return null;
  return (
    <section className="border-t border-zinc-200 bg-paper py-14 lg:py-20" aria-labelledby="vua-xem">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <h2 id="vua-xem" className="font-display mb-6 text-2xl font-semibold sm:text-4xl">Bạn vừa xem</h2>
        <ul className="-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:scroll-px-8 sm:px-8">
          {products.map((p) => (
            <li key={p.slug} className="w-[46vw] shrink-0 snap-start sm:w-[260px]"><ProductCard product={p} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Ghi nhận trang sản phẩm vừa mở. */
export function TrackView({ slug }: { slug: string }) {
  const { addRecent } = useStore();
  useEffect(() => addRecent(slug), [slug, addRecent]);
  return null;
}
