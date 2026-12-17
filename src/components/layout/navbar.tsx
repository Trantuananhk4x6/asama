"use client";

import Link from "next/link";
import { IntentLink } from "@/components/layout/intent-link";
import { BrandLogo } from "@/components/layout/brand-logo";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, ShoppingBag, Menu, Search, ChevronDown, Phone } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { SITE_CONFIG } from "@/lib/site-config";

// Lớp phủ (kèm framer-motion, gợi ý tìm kiếm) chỉ tải sau lần đầu khách chạm/rê/tab vào đầu trang.
const overlays = () => import("@/components/layout/nav-overlays");
const MegaMenu = dynamic(() => overlays().then((m) => m.MegaMenu), { ssr: false });
const MobileMenu = dynamic(() => overlays().then((m) => m.MobileMenu), { ssr: false });
const SearchOverlay = dynamic(() => overlays().then((m) => m.SearchOverlay), { ssr: false });
const DropList = dynamic(() => overlays().then((m) => m.DropList), { ssr: false });

export type NavLink = { href: string; title: string; desc: string };

export const CATS = [
  { href: "/mu-bao-hiem/kinh-am", title: "Kính âm", desc: "Nón nửa đầu và 3/4 có kính ẩn, kéo xuống khi cần.", image: "/images/studio/visor-navy.jpg" },
  { href: "/mu-bao-hiem/nua-dau", title: "Nửa đầu 1/2", desc: "Gọn nhẹ, thoáng khí, dễ in thương hiệu theo yêu cầu.", image: "/images/studio/half-red.jpg" },
  { href: "/mu-bao-hiem/ba-phan-tu", title: "3/4 đầu", desc: "Che phủ tai và gáy, có bản kính chắn gió dài.", image: "/images/studio/three-quarter-clear.jpg" },
  { href: "/mu-bao-hiem/fullface", title: "Fullface", desc: "Bảo vệ toàn bộ đầu, thái dương và cằm.", image: "/images/studio/fullface-black.jpg" },
  { href: "/mu-bao-hiem/tre-em", title: "Trẻ em", desc: "Form nhỏ nhẹ cho bé, vòng đầu phù hợp từng độ tuổi.", image: "/images/studio/kids-yellow.jpg" },
  { href: "/mu-bao-hiem/xe-dap", title: "Xe đạp", desc: "Nhẹ, nhiều khe gió, có bản kèm kính chắn.", image: "/images/products/mu-bao-hiem-xe-dap-hong-kinh-den/1.jpg" },
  { href: "/mu-bao-hiem/phu-kien", title: "Phụ kiện kính", desc: "Kính lửng, kính phi công, kính phủ mặt.", image: "/images/helmet-a152.jpg" },
];

export const BIZ = [
  { href: "/#in-theo-yeu-cau", title: "Nhận in theo yêu cầu", desc: "Gửi logo, màu và số lượng — xưởng làm theo mẫu." },
  { href: "/lien-he", title: "Mũ quà tặng doanh nghiệp", desc: "Làm quà cho đối tác, nhân viên." },
  { href: "/mu-bao-hiem/tre-em", title: "Mũ cho trường học", desc: "Mũ trẻ em nhẹ, in theo tên trường." },
];

export const AREAS = [
  { href: "/khu-vuc/bien-hoa", title: "Biên Hòa", desc: "Hố Nai, Tam Hiệp, Long Bình, các KCN." },
  { href: "/khu-vuc/long-thanh", title: "Long Thành", desc: "KCN Long Thành, Quốc lộ 51." },
  { href: "/khu-vuc/nhon-trach", title: "Nhơn Trạch", desc: "Các KCN và khu dân cư Nhơn Trạch." },
  { href: "/khu-vuc/trang-bom", title: "Trảng Bom", desc: "Giang Điền, Sông Mây, Quốc lộ 1 và 20." },
  { href: "/khu-vuc/long-khanh", title: "Long Khánh", desc: "TP. Long Khánh và vùng lân cận." },
  { href: "/khu-vuc", title: "Xem tất cả khu vực", desc: "Vĩnh Cửu, Thống Nhất, Xuân Lộc…" },
];

export const HELP = [
  { href: "/blog/cach-chon-size-mu-bao-hiem", title: "Cách chọn size vòng đầu", desc: "Đo 30 giây, chọn đúng size." },
  { href: "/blog/cach-kiem-tra-tem-cr-that-gia", title: "Kiểm tra tem CR thật", desc: "Phân biệt tem hợp quy thật và giả." },
  { href: "/lien-he", title: "Liên hệ & nhận tư vấn", desc: "Gọi, nhắn Zalo hoặc để lại số điện thoại." },
  { href: "/gioi-thieu", title: "Giới thiệu", desc: "Website này và xưởng sản xuất mũ." },
];

export const LINKS = [{ href: "/blog", label: "Cẩm nang" }];
export const MOBILE_LINKS = [...AREAS.slice(0, 5), ...BIZ, ...HELP.slice(0, 3)].map((x) => ({ href: x.href, label: x.title }));

export const SEARCH_TAGS = ["Fullface", "Nửa đầu", "3/4 đầu", "Kính âm", "Xe đạp", "Trẻ em"];

export function Navbar() {
  const { cartCount, setCartOpen, wishlist } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [mega, setMega] = useState(false);
  const [drop, setDrop] = useState<"biz" | "help" | "area" | null>(null);
  const [search, setSearch] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [armed, setArmed] = useState(false);
  const arm = () => setArmed(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setArmed(true);
        setSearch((v) => !v);
      }
      if (e.key === "Escape") {
        setSearch(false);
        setMega(false);
        setDrop(null);
        setMobile(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("header")) { setMega(false); setDrop(null); }
    };
    window.addEventListener("pointerdown", onDown);
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    setMega(false);
    setDrop(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = mobile || search ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [mobile, search]);

  function goSearch(t: string) {
    setSearch(false);
    router.push(t ? `/mu-bao-hiem?q=${encodeURIComponent(t)}` : "/mu-bao-hiem");
  }

  const tel = `tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`;
  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const navItem =
    "relative inline-flex h-full items-center px-4 text-[13px] font-bold uppercase tracking-wide transition-colors";

  return (
    <>
      <div className="hidden bg-ink text-[12px] font-medium text-paper lg:block">
        <div className="mx-auto flex h-8 max-w-[1400px] items-center justify-between px-8">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-hazard" />
            Giao mũ toàn quốc, đồng hành cùng doanh nghiệp
          </span>
          <span className="opacity-75">Nhận in theo yêu cầu</span>
        </div>
      </div>

      <header
        onPointerEnter={arm}
        onPointerDown={arm}
        onTouchStart={arm}
        onFocus={arm}
        onMouseLeave={() => { setMega(false); setDrop(null); }}
        onClick={(e) => { if ((e.target as HTMLElement).closest("a")) { setMega(false); setDrop(null); } }}
        className={`sticky top-0 z-40 border-b-2 border-ink bg-paper transition-shadow duration-300 ${
          scrolled ? "shadow-[0_6px_0_0_rgba(27,26,28,0.08)]" : ""
        }`}
      >
        <div className="mx-auto grid h-[68px] max-w-[1400px] grid-cols-[auto_1fr_auto] items-center gap-6 px-4 sm:px-8">
          {/* Trang chủ là trang tĩnh nặng nhất (~30 KB RSC + JS): chỉ tải trước khi khách có ý bấm, không tải ngay khi logo hiện ra ở mọi trang. */}
          <IntentLink href="/" className="flex shrink-0 items-center" aria-label="Nón Bảo Hiểm Đồng Nai — Trang chủ">
            <BrandLogo />
          </IntentLink>

          <nav aria-label="Điều hướng chính" className="hidden h-full items-stretch justify-center min-[1360px]:flex">
            <button
              type="button"
              aria-expanded={mega}
              onMouseEnter={() => { setMega(true); setDrop(null); }}
              onClick={(e) => { setArmed(true); setMega(e.detail === 0 ? !mega : true); setDrop(null); }}
              className={`${navItem} cursor-pointer gap-1.5 ${mega || active("/mu-bao-hiem") ? "text-signal" : "hover:text-signal"}`}
            >
              Mũ bảo hiểm
              <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${mega ? "rotate-180" : ""}`} />
              <span className={`absolute inset-x-4 bottom-0 h-[3px] bg-signal transition-transform duration-300 ${mega ? "scale-x-100" : "scale-x-0"}`} />
            </button>
            <DropItem id="area" label="Khu vực Đồng Nai" items={AREAS} drop={drop} setDrop={setDrop} setMega={setMega} navItem={navItem} armed={armed} />
            <DropItem id="biz" label="Doanh nghiệp" items={BIZ} drop={drop} setDrop={setDrop} setMega={setMega} navItem={navItem} armed={armed} />
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onMouseEnter={() => { setMega(false); setDrop(null); }}
                className={`${navItem} group ${active(l.href) ? "text-signal" : "hover:text-signal"}`}
              >
                {l.label}
                <span className={`absolute inset-x-4 bottom-0 h-[3px] bg-signal transition-transform duration-300 group-hover:scale-x-100 ${active(l.href) ? "scale-x-100" : "scale-x-0"}`} />
              </Link>
            ))}
            <DropItem id="help" label="Hỗ trợ" items={HELP} drop={drop} setDrop={setDrop} setMega={setMega} navItem={navItem} armed={armed} />
          </nav>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSearch(true)}
              aria-label="Tìm kiếm sản phẩm"
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-ink px-4 text-xs font-medium text-zinc-600 transition-colors hover:bg-hazard hover:text-ink"
            >
              <Search className="h-4 w-4" />
              <span className="hidden xl:inline">Tìm mũ…</span>
              <kbd className="hidden border border-ink/30 px-1 text-[10px] xl:inline">⌘K</kbd>
            </button>

            <a
              href={tel}
              className="hidden h-11 items-center gap-2 rounded-full border-2 border-ink bg-hazard px-5 text-[13px] font-bold transition-transform hover:-translate-y-0.5 hover:shadow-hard-sm md:inline-flex"
            >
              <Phone className="h-4 w-4" />
              {SITE_CONFIG.hotlinePrimary}
            </a>

            <Link
              href="/yeu-thich"
              aria-label={`Mẫu đã lưu${wishlist.length ? `, ${wishlist.length} mẫu` : ""}`}
              className="relative hidden h-11 w-11 items-center justify-center rounded-full border-2 border-ink transition-colors hover:bg-ink hover:text-paper sm:inline-flex"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-signal px-1 text-[11px] font-bold text-white">{wishlist.length}</span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Giỏ hàng${cartCount ? `, ${cartCount} sản phẩm` : ""}`}
              className="relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-ink text-paper transition-colors hover:bg-signal"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-hazard px-1 text-[11px] font-bold text-ink">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobile(true)}
              aria-label="Mở menu"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border-2 border-ink min-[1360px]:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* MEGA MENU */}
        {armed && <MegaMenu open={mega} onClose={() => setMega(false)} />}
      </header>

      {/* MOBILE MENU */}
      {armed && <MobileMenu open={mobile} onClose={() => setMobile(false)} wishCount={wishlist.length} tel={tel} telLabel={SITE_CONFIG.hotlinePrimary} />}

      {/* SEARCH */}
      {armed && <SearchOverlay open={search} onClose={() => setSearch(false)} onSearch={goSearch} />}
    </>
  );
}


function DropItem({
  id, label, items, drop, setDrop, setMega, navItem, armed,
}: {
  id: "biz" | "help" | "area";
  label: string;
  items: NavLink[];
  drop: "biz" | "help" | "area" | null;
  setDrop: (v: "biz" | "help" | "area" | null) => void;
  setMega: (v: boolean) => void;
  navItem: string;
  armed: boolean;
}) {
  const open = drop === id;
  return (
    <div className="relative h-full" onMouseEnter={() => { setMega(false); setDrop(id); }}>
      <button
        type="button"
        aria-expanded={open}
        onClick={(e) => setDrop(e.detail === 0 && open ? null : id)}
        className={`${navItem} h-full cursor-pointer gap-1.5 ${open ? "text-signal" : "hover:text-signal"}`}
      >
        {label}
        <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        <span className={`absolute inset-x-4 bottom-0 h-[3px] bg-signal transition-transform duration-300 ${open ? "scale-x-100" : "scale-x-0"}`} />
      </button>
      {armed && <DropList open={open} items={items} />}
    </div>
  );
}
