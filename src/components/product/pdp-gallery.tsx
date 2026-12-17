"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";

export function PdpGallery({ images, name, sku }: { images: string[]; name: string; sku: string }) {
  const [i, setI] = useState(0);
  const [pos, setPos] = useState({ x: 50, y: 50, on: false });
  const list = images.length ? images : ["/images/helmet-a152.jpg"];
  const enter = useRef<HTMLDivElement>(null);
  const shown = useRef(i);
  const touchX = useRef<number | null>(null);
  const swipe = (dx: number) => {
    if (Math.abs(dx) > 40) setI((n) => (n + (dx < 0 ? 1 : -1) + list.length) % list.length);
  };

  // Ảnh đầu hiện ngay từ HTML (không chờ JS, để LCP không trễ tới lúc hydrate);
  // chỉ khi khách đổi ảnh mới chạy hiệu ứng hiện dần như trước.
  useEffect(() => {
    if (shown.current === i) return;
    shown.current = i;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    enter.current?.animate(
      reduce ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(0.97)" }, { opacity: 1, transform: "scale(1)" }],
      { duration: 350, easing: "ease-out" },
    );
  }, [i]);

  return (
    <div className="lg:sticky lg:top-28">
      <div className="overflow-clip rounded-3xl border border-zinc-200 bg-white">
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 text-[13px] font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" /> <span className="hidden sm:inline">QCVN 2:2021/BKHCN · </span>Tem CR
          </span>
          <span className="truncate pl-3">{sku}</span>
        </div>
        <div
          className="relative aspect-square cursor-zoom-in touch-pan-y overflow-hidden bg-white"
          onPointerDown={(e) => { touchX.current = e.pointerType === "mouse" ? null : e.clientX; }}
          onPointerUp={(e) => { if (touchX.current !== null) swipe(e.clientX - touchX.current); touchX.current = null; }}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, on: e.pointerType === "mouse" });
          }}
          onPointerLeave={() => setPos((p) => ({ ...p, on: false }))}
        >
          <div
            style={{ transformOrigin: `${pos.x}% ${pos.y}%`, transform: `scale(${pos.on ? 1.9 : 1})`, transitionDuration: pos.on ? "250ms" : "350ms" }}
            className="absolute inset-0 transition-transform ease-out motion-reduce:transition-none"
          >
            <div ref={enter} className="absolute inset-0">
              <Image
                key={list[i]}
                src={list[i]}
                alt={`${name} — ảnh ${i + 1}`}
                fill
                priority={i === 0}
                fetchPriority={i === 0 ? "high" : "auto"}
                quality={92}
                sizes="(max-width:1024px) 92vw, 46vw"
                className="object-contain p-3"
              />
            </div>
          </div>
          <span className="absolute bottom-3 right-3 rounded-full border border-zinc-200 bg-white/90 px-2.5 py-0.5 text-[12px] font-semibold text-zinc-700">
            {i + 1}/{list.length}
          </span>
        </div>
      </div>

      {list.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">
          {list.map((src, idx) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setI(idx)}
                aria-label={`Xem ảnh ${idx + 1}`}
                aria-current={idx === i}
                className={`relative block aspect-square w-full cursor-pointer overflow-hidden rounded-xl border bg-white transition-colors ${
                  idx === i ? "border-ink ring-1 ring-ink" : "border-zinc-200 hover:border-zinc-400"
                }`}
              >
                <Image src={src} alt="" aria-hidden="true" fill sizes="140px" quality={80} className="object-contain p-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
