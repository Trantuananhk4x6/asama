"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { SITE_CONFIG } from "@/lib/site-config";

const AREAS = ["Biên Hòa", "Long Thành", "Nhơn Trạch", "Trảng Bom", "Long Khánh", "Vĩnh Cửu", "Thống Nhất", "Xuân Lộc", "Khu vực khác"];
const NEEDS = ["Báo giá theo mẫu", "Mua lẻ vài chiếc", "Đặt số lượng cho doanh nghiệp / trường học", "Nhận in theo yêu cầu", "Cần tư vấn chọn mũ"];

/** Form xin tư vấn: gửi về /api/orders (loại b2b_quote), server chuyển tiếp cho xưởng. */
export function ContactForm({ compact = false, source = "form" }: { compact?: boolean; source?: string }) {
  const { utm } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState(AREAS[0]);
  const [need, setNeed] = useState(NEEDS[NEEDS.length - 1]);
  const [note, setNote] = useState("");
  const [wanted, setWanted] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  // Từ nút "Yêu cầu báo giá" ở thẻ sản phẩm: /lien-he?mau=<tên mẫu>&ban=<size, màu>
  useEffect(() => {
    if (compact) return;
    const q = new URLSearchParams(window.location.search);
    const m = q.get("mau")?.trim().slice(0, 140);
    if (!m) return;
    const v = q.get("ban")?.trim().slice(0, 60);
    setWanted(v ? `${m} (${v})` : m);
    setNeed("Báo giá theo mẫu");
  }, [compact]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderType: "b2b_quote",
          customerName: name,
          phone,
          address: area,
          items: [],
          note: `[${source}] ${need}${wanted ? ` — Mẫu: ${wanted}` : ""}${note ? ` — ${note}` : ""}`.slice(0, 480),
          utm,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(typeof data.error === "string" ? data.error : "Gửi không thành công");
      }
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gửi không thành công");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl border border-zinc-200 bg-white p-6 text-ink shadow-[0_24px_48px_-28px_rgba(27,26,28,.45)]">
        <CheckCircle2 className="h-9 w-9 text-signal" />
        <p className="font-display mt-3 text-2xl font-semibold">Đã nhận thông tin của bạn</p>
        <p className="mt-2 text-[15px] leading-relaxed text-zinc-700">
          Xưởng sẽ gọi lại cho bạn. Cần gấp, hãy gọi <a className="font-bold text-red-700" href={`tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`}>{SITE_CONFIG.hotlinePrimary}</a> hoặc nhắn Zalo.
        </p>
      </div>
    );
  }

  const field = "h-12 w-full rounded-xl border border-zinc-400 bg-white px-4 text-[16px] text-ink placeholder:text-zinc-500 transition-colors hover:border-zinc-600 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/15";
  return (
    <form id={compact ? undefined : "bao-gia"} onSubmit={submit} className="rounded-2xl border border-zinc-200 bg-white p-5 text-ink shadow-[0_24px_48px_-28px_rgba(27,26,28,.45)] sm:p-6" aria-label={compact ? "Form nhận tư vấn nhanh" : "Form nhận tư vấn"}>
      <p className="font-display text-xl font-semibold leading-tight">{wanted ? "Yêu cầu báo giá" : "Để lại số điện thoại, xưởng gọi lại tư vấn"}</p>
      {wanted && <p className="mt-2 rounded-xl bg-hazard/40 px-3 py-2 text-[14px] font-semibold">Mẫu: {wanted}</p>}
      <div className="mt-4 grid gap-3">
        <label className="block">
          <span className="mb-1 block text-[13px] font-bold">Họ tên</span>
          <input required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} placeholder="Nguyễn Văn A" />
        </label>
        <label className="block">
          <span className="mb-1 block text-[13px] font-bold">Số điện thoại</span>
          <input required type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} placeholder="09xx xxx xxx" />
        </label>
        {!compact && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-[13px] font-bold">Khu vực</span>
                <select value={area} onChange={(e) => setArea(e.target.value)} className={field}>
                  {AREAS.map((a) => <option key={a}>{a}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[13px] font-bold">Bạn cần</span>
                <select value={need} onChange={(e) => setNeed(e.target.value)} className={field}>
                  {NEEDS.map((a) => <option key={a}>{a}</option>)}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-[13px] font-bold">Ghi chú (không bắt buộc)</span>
              <textarea maxLength={300} rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={`${field} h-auto py-3`} placeholder="Kiểu mũ, số lượng, màu, logo…" />
            </label>
          </>
        )}
      </div>
      {state === "error" && <p role="alert" className="mt-3 text-[14px] font-semibold text-red-700">{error}. Bạn có thể gọi {SITE_CONFIG.hotlinePrimary}.</p>}
      <button type="submit" disabled={state === "sending"} className="mt-4 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-signal px-6 text-[16px] font-bold text-white transition-colors hover:bg-ink disabled:opacity-60">
        <Send className="h-5 w-5" /> {state === "sending" ? "Đang gửi…" : "Gửi, nhận tư vấn"}
      </button>
      <p className="mt-3 text-[12px] leading-relaxed text-zinc-600">Thông tin được chuyển cho xưởng và chỉ dùng để liên hệ tư vấn.</p>
    </form>
  );
}
