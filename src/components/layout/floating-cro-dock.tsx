"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { PhoneCall, MessageCircle, Building2, X, Headphones } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

export function FloatingCroDock() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("pointerdown", out);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("pointerdown", out); window.removeEventListener("keydown", esc); };
  }, [open]);
  const onPdp = pathname.split("/").filter(Boolean).length >= 3 && pathname.startsWith("/mu-bao-hiem/");

  return (
    <div ref={box} className={`fixed right-4 z-40 flex flex-col items-end gap-2.5 sm:right-6 ${onPdp ? "bottom-24 lg:bottom-6" : "bottom-4 sm:bottom-6"}`}>
      {open && (
        <div className="flex flex-col gap-2 rounded-none border-2 border-ink bg-paper p-2.5 shadow-hard">
          <Link
            href="/#in-theo-yeu-cau"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-2.5 rounded-none px-3.5 py-2 text-xs font-bold text-zinc-900 hover:bg-hazard"
          >
            <Building2 className="h-4 w-4 text-red-600" />
            Đặt in theo yêu cầu
          </Link>
          <a
            href={SITE_CONFIG.zalo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-none px-3.5 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50"
          >
            <MessageCircle className="h-4 w-4" />
            Chat Zalo Xưởng
          </a>
          <a
            href={`tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`}
            className="inline-flex items-center gap-2.5 rounded-none bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700"
          >
            <PhoneCall className="h-4 w-4" />
            Gọi {SITE_CONFIG.hotlinePrimary}
          </a>
        </div>
      )}

      <a
        href={SITE_CONFIG.zalo}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat Zalo ${SITE_CONFIG.hotlinePrimary}`}
        title={`Zalo ${SITE_CONFIG.hotlinePrimary}`}
        className="zalo-fab"
      >
        <span aria-hidden className="zalo-wave" />
        <span aria-hidden className="zalo-wave zalo-wave-late" />
        <span aria-hidden className="zalo-ring" />
        <span className="zalo-core">Zalo</span>
        <span aria-hidden className="zalo-dot" />
        <span aria-hidden className="zalo-tip">Chat Zalo ngay ✨</span>
      </a>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Hỗ trợ nhanh"
        className="inline-flex h-12 items-center justify-center gap-2 max-sm:w-12 max-sm:px-0 btn-pop rounded-full border border-paper/30 bg-ink px-5 text-[13px] font-bold text-paper shadow-[0_8px_24px_rgba(0,0,0,.28)] transition-colors hover:bg-signal cursor-pointer"
      >
        {open ? <X className="h-4 w-4" /> : <Headphones className="h-4 w-4" />}
        <span className="hidden sm:inline">{open ? "Đóng" : "Tư vấn nhanh"}</span>
      </button>
    </div>
  );
}
