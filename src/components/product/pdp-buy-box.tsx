"use client";

import { useState } from "react";
import { Heart, Phone, ShoppingBag, ShieldCheck, Truck, RefreshCw, Check, Building2, MessageCircle } from "lucide-react";
import { formatVND, SITE_CONFIG } from "@/lib/site-config";
import { useStore } from "@/components/providers/store-provider";
import { QtyInput } from "@/components/cart/qty-input";
import { ShimmerButton } from "@/components/ui/motion-kit";

export interface ProductVariant {
  size: string;
  color: string;
  colorHex: string;
  sku: string;
  stock: number;
  priceDelta: number;
}

export function PdpBuyBox({
  product,
  variants,
  mainImage,
}: {
  product: {
    slug: string;
    categorySlug: string;
    name: string;
    sku: string;
    price: number;
    compareAtPrice: number | null;
    b2bPrice: number;
    b2bMinQty: number;
    stock: number;
  };
  variants: ProductVariant[];
  mainImage: string;
}) {
  const { addToCart, wishlist, toggleWish } = useStore();
  const saved = wishlist.includes(product.slug);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);

  const selected = variants[selectedIdx] || {
    size: "",
    color: "",
    colorHex: "#111827",
    sku: product.sku,
    stock: product.stock,
    priceDelta: 0,
  };

  const finalPrice = product.price + (selected.priceDelta || 0);
  const hasPrice = product.price > 0;

  function handleAdd() {
    addToCart({
      sku: selected.sku,
      slug: product.slug,
      categorySlug: product.categorySlug,
      name: product.name,
      variant: variants.length ? `${selected.size}, ${selected.color}` : "Size, màu xưởng tư vấn",
      price: finalPrice,
      qty,
      image: mainImage,
    });
  }

  return (
    <div className="space-y-5">
      {/* Price & Stock Above the Fold */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="font-display text-3xl font-semibold">{hasPrice ? formatVND(finalPrice) : "Giá theo số lượng"}</span>
          {hasPrice && product.compareAtPrice && (
            <span className="text-sm text-zinc-500 line-through">
              {formatVND(product.compareAtPrice)}
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-zinc-200 px-3 py-1 text-[13px] font-semibold text-ink">
            <Check className="h-3.5 w-3.5" />
            {variants.length > 0 ? `Còn hàng (${selected.stock} cái)` : "Nhận đặt hàng"}
          </span>
        </div>
        <p className="mt-2 flex items-center gap-2 text-[14px] text-zinc-600">
          <Building2 className="h-4 w-4 shrink-0 text-red-600" />
          {hasPrice ? "Đặt số lượng lớn cho doanh nghiệp: gọi hoặc nhắn Zalo để có giá riêng." : "Thêm vào giỏ rồi gửi đi, xưởng gọi lại báo giá theo số lượng."}
        </p>
      </div>

      {/* Variant Selector (Size + Color) */}
      {variants.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-500">
            Chọn phiên bản (Size & Màu sơn):{" "}
            <span className="text-zinc-950">
              {selected.size} — {selected.color}
            </span>
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {variants.map((v, idx) => (
              <button
                key={v.sku}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`flex items-center gap-2.5 rounded-2xl border-2 p-3 text-left transition-all cursor-pointer ${
                  idx === selectedIdx
                    ? "border-ink bg-hazard shadow-hard-sm"
                    : "border-ink/30 bg-white hover:border-ink"
                }`}
              >
                <span
                  className="h-5 w-5 shrink-0 border-2 border-ink"
                  style={{ backgroundColor: v.colorHex }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-zinc-950">{v.size}</p>
                  <p className="truncate text-[11px] text-ink/80">{v.color}</p>
                </div>
                {v.priceDelta > 0 && (
                  <span className="text-[11px] font-semibold text-red-600">
                    +{formatVND(v.priceDelta)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Số lượng, thêm giỏ, lưu mẫu */}
      <div className="flex flex-wrap items-center gap-3">
        <QtyInput value={qty} onChange={setQty} />
        <ShimmerButton onClick={handleAdd} className="h-12 flex-1 whitespace-nowrap rounded-full border-0 normal-case text-[15px] shadow-none">
          <ShoppingBag className="h-4 w-4" />
          {hasPrice ? `Thêm vào giỏ, ${formatVND(finalPrice * qty)}` : "Thêm vào giỏ"}
        </ShimmerButton>
        <button
          type="button"
          onClick={() => toggleWish(product.slug, product.name)}
          aria-pressed={saved}
          aria-label={saved ? "Bỏ lưu mẫu này" : "Lưu mẫu này"}
          className="grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-zinc-300 bg-white hover:border-ink hover:text-signal"
        >
          <Heart className={`h-5 w-5 ${saved ? "fill-signal text-signal" : ""}`} />
        </button>
      </div>
      <a href={SITE_CONFIG.zalo} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#0068ff] text-[15px] font-bold text-white transition-[filter] hover:brightness-110">
        <MessageCircle className="h-4 w-4" /> Nhắn Zalo hỏi giá
      </a>
      <a href={`tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`} className="flex h-12 items-center justify-center gap-2 rounded-full border border-ink text-[15px] font-bold transition-colors hover:bg-ink hover:text-paper">
        <Phone className="h-4 w-4" /> Gọi {SITE_CONFIG.hotlinePrimary}
      </a>

      {/* Trust Guarantees */}
      <div className="grid grid-cols-3 gap-2 border-t border-zinc-200 pt-4 text-center text-[11px] text-zinc-600">
        <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
          <ShieldCheck className="mx-auto mb-1 h-4 w-4 text-red-600" />
          <span className="font-semibold text-zinc-900">Chuẩn QCVN</span>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
          <RefreshCw className="mx-auto mb-1 h-4 w-4 text-red-600" />
          <span className="font-semibold text-zinc-900">Tư vấn chọn size</span>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
          <Truck className="mx-auto mb-1 h-4 w-4 text-red-600" />
          <span className="font-semibold text-zinc-900">Giao toàn quốc</span>
        </div>
      </div>
    </div>
  );
}
