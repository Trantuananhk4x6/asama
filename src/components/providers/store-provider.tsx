"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

export interface CartItem {
  sku: string;
  slug: string;
  categorySlug: string;
  name: string;
  variant: string;
  price: number;
  qty: number;
  image: string;
}

export interface UtmData {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  referrer: string | null;
}

interface StoreContextType {
  cart: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  /** Mặc định mở giỏ sau khi thêm; thẻ sản phẩm truyền `{ open: false }` để khách xem tiếp. */
  addToCart: (item: CartItem, opts?: { open?: boolean }) => void;
  updateQty: (sku: string, delta: number) => void;
  setQty: (sku: string, qty: number) => void;
  removeItem: (sku: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  /** Có mẫu chưa niêm yết giá: đơn được gửi đi dưới dạng xin báo giá. */
  needsQuote: boolean;
  /** Đã đọc xong dữ liệu lưu trên máy khách. */
  ready: boolean;
  wishlist: string[];
  toggleWish: (slug: string, name: string) => void;
  recent: string[];
  addRecent: (slug: string) => void;
  utm: UtmData;
}

const StoreContext = createContext<StoreContextType | null>(null);

const UTM_STORAGE_KEY = "nbhdn_utm_attribution";
const CART_STORAGE_KEY = "nbhdn_cart_v1";
const WISH_STORAGE_KEY = "nbhdn_wish_v1";
const RECENT_STORAGE_KEY = "nbhdn_recent_v1";
/** Khớp giới hạn của /api/orders. */
export const MAX_LINES = 30;
export const MAX_QTY = 10000;

const clampQty = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(n) || 1));

function readList<T>(key: string, ok: (x: unknown) => x is T): T[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(v) ? v.filter(ok) : [];
  } catch {
    return [];
  }
}
function save(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* chế độ riêng tư */ }
}
const isSlug = (x: unknown): x is string => typeof x === "string" && x.length > 0;
const isCartItem = (x: unknown): x is CartItem => {
  const i = x as CartItem | null;
  return !!i && isSlug(i.sku) && isSlug(i.slug) && typeof i.qty === "number" && typeof i.price === "number";
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [utm, setUtm] = useState<UtmData>({
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_content: null,
    referrer: null,
  });

  // Capture UTM parameters from Facebook / TikTok / Shopee / Zalo referrals
  useEffect(() => {
    setCart(readList(CART_STORAGE_KEY, isCartItem));
    setWishlist(readList(WISH_STORAGE_KEY, isSlug));
    // Trang sản phẩm ghi "đã xem" ngay khi mở, có thể trước lúc đọc xong: gộp chứ không ghi đè
    setRecent((now) => [...new Set([...now, ...readList(RECENT_STORAGE_KEY, isSlug)])].slice(0, 12));
    setReady(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const src = params.get("utm_source");
      const med = params.get("utm_medium");
      const camp = params.get("utm_campaign");
      const cont = params.get("utm_content");

      if (src || med || camp || cont) {
        const captured: UtmData = {
          utm_source: src,
          utm_medium: med,
          utm_campaign: camp,
          utm_content: cont,
          referrer: document.referrer || null,
        };
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(captured));
        setUtm(captured);
      } else {
        const existing = sessionStorage.getItem(UTM_STORAGE_KEY);
        if (existing) {
          setUtm(JSON.parse(existing));
        } else if (document.referrer) {
          const refUtm: UtmData = {
            utm_source: inferSourceFromReferrer(document.referrer),
            utm_medium: "referral",
            utm_campaign: null,
            utm_content: null,
            referrer: document.referrer,
          };
          sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(refUtm));
          setUtm(refUtm);
        }
      }
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  // Mở nhiều tab: tab này đổi giỏ thì tab kia đọc lại, không ghi đè mất hàng
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_STORAGE_KEY) setCart(readList(CART_STORAGE_KEY, isCartItem));
      if (e.key === WISH_STORAGE_KEY) setWishlist(readList(WISH_STORAGE_KEY, isSlug));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => { if (ready) save(CART_STORAGE_KEY, cart); }, [ready, cart]);
  useEffect(() => { if (ready) save(WISH_STORAGE_KEY, wishlist); }, [ready, wishlist]);
  useEffect(() => { if (ready) save(RECENT_STORAGE_KEY, recent); }, [ready, recent]);

  const addToCart = useCallback((item: CartItem, opts?: { open?: boolean }) => {
    if (cart.length >= MAX_LINES && !cart.some((i) => i.sku === item.sku)) {
      toast.error(`Giỏ chứa tối đa ${MAX_LINES} mẫu. Bạn gửi giỏ này trước hoặc bỏ bớt mẫu nhé.`);
      return;
    }
    setCart((prev) =>
      prev.some((i) => i.sku === item.sku)
        ? prev.map((i) => (i.sku === item.sku ? { ...i, qty: clampQty(i.qty + item.qty) } : i))
        : [...prev, { ...item, qty: clampQty(item.qty) }],
    );
    if (opts?.open === false) {
      toast.success(`Đã thêm vào giỏ: ${item.name}`, { action: { label: "Xem giỏ", onClick: () => setCartOpen(true) } });
    } else {
      setCartOpen(true);
    }
  }, [cart]);

  const updateQty = useCallback((sku: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.sku === sku ? { ...i, qty: Math.min(MAX_QTY, i.qty + delta) } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const setQty = useCallback((sku: string, qty: number) => {
    setCart((prev) => prev.map((i) => (i.sku === sku ? { ...i, qty: clampQty(qty) } : i)));
  }, []);

  const toggleWish = useCallback((slug: string, name: string) => {
    const on = wishlist.includes(slug);
    setWishlist((prev) => (on ? prev.filter((s) => s !== slug) : [slug, ...prev.filter((s) => s !== slug)].slice(0, 60)));
    toast(on ? `Đã bỏ lưu: ${name}` : `Đã lưu: ${name}`);
  }, [wishlist]);

  const addRecent = useCallback((slug: string) => {
    setRecent((prev) => (prev[0] === slug ? prev : [slug, ...prev.filter((s) => s !== slug)].slice(0, 12)));
  }, []);

  const removeItem = useCallback((sku: string) => {
    setCart((prev) => prev.filter((i) => i.sku !== sku));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        isCartOpen,
        setCartOpen,
        addToCart,
        updateQty,
        setQty,
        removeItem,
        clearCart,
        cartCount,
        cartTotal,
        needsQuote: cart.some((i) => i.price <= 0),
        ready,
        wishlist,
        toggleWish,
        recent,
        addRecent,
        utm,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

function inferSourceFromReferrer(ref: string): string {
  const lower = ref.toLowerCase();
  if (lower.includes("facebook") || lower.includes("fb.com")) return "facebook";
  if (lower.includes("tiktok")) return "tiktok";
  if (lower.includes("shopee")) return "shopee";
  if (lower.includes("zalo")) return "zalo";
  if (lower.includes("google")) return "google";
  return "referral";
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
