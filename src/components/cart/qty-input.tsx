"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { MAX_QTY } from "@/components/providers/store-provider";

/** Ô số lượng: bấm cộng trừ hoặc gõ thẳng số lớn cho đơn doanh nghiệp. */
export function QtyInput({ value, onChange, label = "Số lượng" }: { value: number; onChange: (n: number) => void; label?: string }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = () => {
    const n = Math.min(MAX_QTY, Math.max(1, parseInt(text, 10) || 1));
    setText(String(n));
    if (n !== value) onChange(n);
  };
  const btn = "grid h-11 w-11 cursor-pointer place-items-center rounded-full hover:bg-zinc-200 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent";
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full border border-zinc-300 bg-white">
      <button type="button" disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="Giảm số lượng" className={btn}><Minus className="h-4 w-4" /></button>
      <input
        inputMode="numeric"
        aria-label={label}
        value={text}
        onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, 5))}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }}
        className="h-11 w-12 bg-transparent text-center text-[16px] font-bold tabular-nums outline-none"
      />
      <button type="button" disabled={value >= MAX_QTY} onClick={() => onChange(value + 1)} aria-label="Tăng số lượng" className={btn}><Plus className="h-4 w-4" /></button>
    </div>
  );
}
