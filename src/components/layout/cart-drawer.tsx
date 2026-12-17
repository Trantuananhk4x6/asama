"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { toast } from "sonner";
import { CartLines } from "@/components/cart/cart-lines";
import { useStore } from "@/components/providers/store-provider";
import { formatVND } from "@/lib/site-config";

export function CartDrawer() {
  const { isCartOpen } = useStore();
  return isCartOpen ? <Drawer /> : null;
}

function Drawer() {
  const { cart, cartCount, cartTotal, needsQuote, setCartOpen } = useStore();
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const opened = useRef(pathname);
  const close = () => setCartOpen(false);

  useEffect(() => {
    toast.dismiss();
    ref.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, []);
  useEffect(() => { if (pathname !== opened.current) setCartOpen(false); }, [pathname, setCartOpen]);

  return (
    <dialog
      ref={ref}
      aria-label="Giỏ hàng"
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-md bg-paper p-0 text-ink backdrop:bg-ink/55"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3">
          <p className="text-[18px] font-bold">Giỏ hàng{cartCount > 0 && ` (${cartCount})`}</p>
          <button type="button" onClick={close} aria-label="Đóng giỏ hàng" className="grid h-11 w-11 cursor-pointer place-items-center rounded-full hover:bg-zinc-200"><X className="h-5 w-5" /></button>
        </div>
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="font-display text-2xl font-semibold">Giỏ đang trống</p>
            <p className="mt-2 text-[15px] text-zinc-600">Chọn vài mẫu ưng ý, xưởng báo giá một lần cho cả giỏ.</p>
            <Link href="/mu-bao-hiem" onClick={close} className="mt-6 inline-flex h-12 items-center rounded-full bg-ink px-6 font-bold text-paper hover:bg-signal">Xem các mẫu mũ</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5" data-lenis-prevent><CartLines onNavigate={close} /></div>
            <div className="border-t border-zinc-200 bg-white p-5">
              {cartTotal > 0 && <p className="mb-2 flex justify-between text-[16px] font-bold"><span>Tạm tính</span><span>{formatVND(cartTotal)}</span></p>}
              {needsQuote && <p className="mb-3 text-[14px] text-zinc-600">Mẫu chưa có giá sẽ được xưởng báo theo số lượng trước khi bạn chốt.</p>}
              <Link href="/gio-hang" onClick={close} className="flex h-13 items-center justify-center rounded-full bg-signal text-[16px] font-bold text-white hover:bg-ink">
                {needsQuote ? "Gửi yêu cầu báo giá" : "Đặt hàng"}
              </Link>
              <button type="button" onClick={close} className="mt-2 h-11 w-full cursor-pointer text-[15px] font-semibold hover:text-signal">Xem tiếp mẫu khác</button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
