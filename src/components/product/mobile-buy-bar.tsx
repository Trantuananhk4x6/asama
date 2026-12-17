"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Phone } from "lucide-react";
import { formatVND, SITE_CONFIG } from "@/lib/site-config";
import type { CartItem } from "@/components/providers/store-provider";

/** Thanh mua hàng dính đáy — chỉ hiện trên mobile sau khi cuộn qua phần đầu trang. */
export function MobileBuyBar({ item }: { item: CartItem }) {
  const { name, price } = item;
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 620);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-paper px-4 py-3 transition-transform duration-300 lg:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex items-center justify-between gap-3 ">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold">{name}</p>
          <p className="truncate text-[14px] font-semibold text-signal">{price > 0 ? formatVND(price) : "Giá theo số lượng"}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <a href={`tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`} aria-label={`Gọi ${SITE_CONFIG.hotlinePrimary}`} className="grid h-12 w-12 place-items-center rounded-full border border-ink">
            <Phone className="h-5 w-5" />
          </a>
          <Link href={`/lien-he?mau=${encodeURIComponent(name)}#bao-gia`} className="inline-flex h-12 items-center gap-2 rounded-full bg-signal px-5 text-[15px] font-bold text-white">
            <FileText className="h-4 w-4" /> Yêu cầu báo giá
          </Link>
        </div>
      </div>
    </div>
  );
}
