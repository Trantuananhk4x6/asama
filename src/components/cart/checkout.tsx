"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Phone } from "lucide-react";
import { CartLines } from "@/components/cart/cart-lines";
import { useStore } from "@/components/providers/store-provider";
import { SITE_CONFIG, formatVND } from "@/lib/site-config";

const tel = `tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`;
const isPhone = (v: string) => /^(\+?84|0)[0-9]{8,10}$/.test(v.replace(/[\s.-]/g, ""));
type Done = { id: number; phone: string; quote: boolean };

export function Checkout() {
  const { cart, ready, cartCount, cartTotal, needsQuote, clearCart, utm } = useStore();
  const [f, setF] = useState({ name: "", phone: "", address: "", note: "" });
  const [touched, setTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);

  const errs = {
    name: f.name.trim().length < 2 ? "Nhập họ tên người nhận" : "",
    phone: isPhone(f.phone.trim()) ? "" : "Nhập số điện thoại, ví dụ 0912 345 678",
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    setTouched(true);
    setError("");
    if (errs.name || errs.phone) {
      e.currentTarget.querySelector<HTMLInputElement>(errs.name ? "#kh-ten" : "#kh-sdt")?.focus();
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderType: "retail",
          customerName: f.name,
          phone: f.phone,
          address: f.address,
          note: [needsQuote ? "Khách xin báo giá." : "", f.note.trim()].filter(Boolean).join(" "),
          items: cart.map(({ sku, name, variant, qty, price }) => ({ sku, name, variant, qty, price })),
          totalAmount: cartTotal,
          utm,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Chưa gửi được đơn.");
      setDone({ id: data.order.id, phone: f.phone.trim(), quote: needsQuote });
      clearCart();
      window.scrollTo(0, 0);
    } catch (err) {
      const msg = err instanceof Error && !(err instanceof TypeError) ? err.message : "Mất kết nối, đơn chưa được gửi.";
      setError(`${msg} Giỏ hàng vẫn còn nguyên, bạn thử lại hoặc gọi ${SITE_CONFIG.hotlinePrimary}.`);
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center" role="status">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-700" />
        <h1 className="font-display mt-4 text-3xl font-semibold sm:text-4xl">{done.quote ? "Đã gửi yêu cầu báo giá" : "Đã nhận đơn hàng"}</h1>
        <p className="mt-3 text-[17px] leading-relaxed">
          Mã đơn của bạn là <strong>#{done.id}</strong>. Xưởng sẽ gọi số <strong>{done.phone}</strong> để {done.quote ? "báo giá, tư vấn size và hẹn giao" : "xác nhận size và hẹn giao"}.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/mu-bao-hiem" className="inline-flex h-12 items-center rounded-full bg-ink px-6 font-bold text-paper hover:bg-signal">Xem tiếp mẫu khác</Link>
          <a href={SITE_CONFIG.zalo} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center rounded-full border border-ink px-6 font-bold hover:bg-ink hover:text-paper">Nhắn Zalo cho xưởng</a>
        </div>
      </div>
    );
  }

  return (
    <>
      <h1 className="font-display text-3xl font-semibold sm:text-5xl">Giỏ hàng</h1>
      {!ready ? (
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-zinc-200/60" aria-hidden />
      ) : cart.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center">
          <p className="font-display text-2xl font-semibold">Giỏ đang trống</p>
          <p className="mt-2 text-[15px] text-zinc-600">Chọn vài mẫu ưng ý, xưởng báo giá một lần cho cả giỏ.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/mu-bao-hiem" className="inline-flex h-12 items-center rounded-full bg-ink px-6 font-bold text-paper hover:bg-signal">Xem các mẫu mũ</Link>
            <Link href="/yeu-thich" className="inline-flex h-12 items-center rounded-full border border-ink px-6 font-bold hover:bg-ink hover:text-paper">Mẫu đã lưu</Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <section aria-label="Sản phẩm trong giỏ" className="lg:col-span-7">
            <p className="border-b border-zinc-200 pb-3 text-[15px] text-zinc-600">{cart.length} mẫu, {cartCount} chiếc</p>
            <CartLines />
          </section>
          <form onSubmit={submit} noValidate className="h-fit rounded-2xl border border-zinc-200 bg-white p-5 sm:p-7 lg:sticky lg:top-24 lg:col-span-5">
            <h2 className="text-[20px] font-bold">{needsQuote ? "Nhận báo giá" : "Thông tin giao hàng"}</h2>
            <p className="mt-1 text-[14px] text-zinc-600">{needsQuote ? "Chưa phải trả tiền. Xưởng gọi báo giá, bạn đồng ý mới làm." : "Thanh toán khi nhận hàng."}</p>
            <div className="mt-5 space-y-4">
              <Field id="kh-ten" label="Họ và tên" autoComplete="name" value={f.name} onChange={(name) => setF({ ...f, name })} error={touched ? errs.name : ""} />
              <Field id="kh-sdt" label="Số điện thoại" type="tel" autoComplete="tel" value={f.phone} onChange={(phone) => setF({ ...f, phone })} error={touched ? errs.phone : ""} />
              <Field id="kh-dc" label="Địa chỉ giao" optional autoComplete="street-address" maxLength={300} value={f.address} onChange={(address) => setF({ ...f, address })} />
              <div>
                <label htmlFor="kh-gc" className="text-[14px] font-semibold">Size, màu, logo cần in <span className="font-normal text-zinc-600">(không bắt buộc)</span></label>
                <textarea id="kh-gc" rows={3} maxLength={450} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} className="mt-1.5 w-full rounded-xl border border-zinc-300 px-4 py-3 text-[16px] outline-none focus:border-ink" />
              </div>
            </div>
            <p className="mt-5 flex items-baseline justify-between border-t border-zinc-200 pt-4 text-[17px] font-bold">
              <span>{needsQuote && cartTotal > 0 ? "Tạm tính phần đã có giá" : "Tổng tiền"}</span>
              <span>{cartTotal > 0 ? formatVND(cartTotal) : "Chờ báo giá"}</span>
            </p>
            {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}
            <button type="submit" disabled={sending} className="mt-4 h-14 w-full cursor-pointer rounded-full bg-signal text-[16px] font-bold text-white transition-colors hover:bg-ink disabled:opacity-60">
              {sending ? "Đang gửi…" : needsQuote ? "Gửi yêu cầu báo giá" : "Đặt hàng"}
            </button>
            <a href={tel} className="mt-2 flex h-11 items-center justify-center gap-2 text-[15px] font-semibold hover:text-signal"><Phone className="h-4 w-4" /> Hoặc gọi {SITE_CONFIG.hotlinePrimary}</a>
          </form>
        </div>
      )}
    </>
  );
}

function Field({ id, label, value, onChange, error, optional, ...rest }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error?: string; optional?: boolean;
  type?: string; autoComplete?: string; maxLength?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-[14px] font-semibold">{label} {optional && <span className="font-normal text-zinc-600">(không bắt buộc)</span>}</label>
      <input
        id={id}
        value={value}
        maxLength={100}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-loi` : undefined}
        className={`mt-1.5 h-12 w-full rounded-xl border px-4 text-[16px] outline-none focus:border-ink ${error ? "border-red-600" : "border-zinc-300"}`}
        {...rest}
      />
      {error && <p id={`${id}-loi`} className="mt-1 text-[13px] text-red-700">{error}</p>}
    </div>
  );
}
