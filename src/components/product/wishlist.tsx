"use client";

import Link from "next/link";
import { useStore } from "@/components/providers/store-provider";
import { ProductCard } from "@/components/product/product-card";
import { useProducts } from "@/components/product/product-strip";

export function Wishlist() {
  const { wishlist, ready } = useStore();
  const { products, failed } = useProducts(wishlist);
  const shown = products?.filter((p) => wishlist.includes(p.slug));

  if (ready && !wishlist.length) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center">
        <p className="font-display text-2xl font-semibold">Chưa lưu mẫu nào</p>
        <p className="mt-2 text-[15px] text-zinc-600">Bấm hình trái tim trên mẫu bạn thích để xem lại ở đây.</p>
        <Link href="/mu-bao-hiem" className="mt-6 inline-flex h-12 items-center rounded-full bg-ink px-6 font-bold text-paper hover:bg-signal">Xem các mẫu mũ</Link>
      </div>
    );
  }
  if (failed) return <p role="alert" className="text-[16px]">Chưa tải được các mẫu đã lưu. Bạn tải lại trang giúp nhé.</p>;
  if (!ready || !shown) return <div className="h-72 animate-pulse rounded-2xl bg-zinc-200/60" aria-hidden />;
  return (
    <>
      <p className="mb-5 text-[15px] text-zinc-600">{shown.length} mẫu, lưu trên thiết bị này</p>
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((p) => <li key={p.slug}><ProductCard product={p} /></li>)}
      </ul>
    </>
  );
}
