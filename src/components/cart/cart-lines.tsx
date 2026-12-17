"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { QtyInput } from "@/components/cart/qty-input";
import { useStore } from "@/components/providers/store-provider";
import { formatVND } from "@/lib/site-config";

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { cart, setQty, removeItem } = useStore();
  return (
    <ul className="divide-y divide-zinc-200">
      {cart.map((item) => {
        const href = `/mu-bao-hiem/${item.categorySlug}/${item.slug}`;
        return (
          <li key={item.sku} className="flex gap-4 py-4">
            <Link href={href} onClick={onNavigate} tabIndex={-1} aria-hidden className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white">
              <Image src={item.image} alt="" fill sizes="96px" className="object-contain p-1.5" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <Link href={href} onClick={onNavigate} className="line-clamp-2 text-[15px] font-semibold leading-snug hover:text-signal">{item.name}</Link>
                  <p className="mt-0.5 text-[13px] text-zinc-600">{item.variant}</p>
                </div>
                <button type="button" onClick={() => removeItem(item.sku)} aria-label={`Xóa ${item.name}`} className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full text-zinc-500 hover:text-signal">
                  <Trash2 className="h-[18px] w-[18px]" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <QtyInput value={item.qty} onChange={(n) => setQty(item.sku, n)} label={`Số lượng ${item.name}`} />
                <p className="text-[15px] font-bold">
                  {item.price > 0 ? formatVND(item.price * item.qty) : <span className="text-[14px] font-medium text-zinc-600">Chờ báo giá</span>}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
