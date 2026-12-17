"use client";

/**
 * Lớp phủ của thanh điều hướng (menu lớn, menu di động, ô tìm kiếm, danh sách thả xuống).
 * Tách khỏi navbar.tsx và chỉ tải khi khách chạm/rê vào đầu trang lần đầu, để framer-motion
 * và phần gợi ý tìm kiếm không nằm trong JS tải ở mọi trang.
 */
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, X, Search, Phone, ArrowUpRight } from "lucide-react";
import { SearchSuggest } from "@/components/layout/search-suggest";
// Nạp động từ navbar.tsx nên lấy lại hằng của navbar không tạo vòng tải.
import { CATS, LINKS, MOBILE_LINKS, SEARCH_TAGS, type NavLink } from "@/components/layout/navbar";

export function MegaMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [hover, setHover] = useState(0);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-x-0 top-full -z-10 hidden h-screen bg-ink/40 min-[1360px]:block"
          />
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full hidden border-b-2 border-ink bg-paper min-[1360px]:block"
          >
            <div className="mx-auto grid max-w-[1400px] grid-cols-12 gap-10 px-8 py-10">
              <ul className="col-span-5 border-t-2 border-ink">
                {CATS.map((c, i) => (
                  <li key={c.href} onMouseEnter={() => setHover(i)}>
                    <Link
                      href={c.href}
                      className={`flex items-center gap-4 border-b-2 border-ink px-3 py-3.5 transition-[background-color,padding] duration-200 ${
                        hover === i ? "bg-ink pl-5 text-paper" : ""
                      }`}
                    >
                      <span className="font-display w-7 text-sm font-semibold text-hazard">{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-display flex-1 text-xl font-semibold">{c.title}</span>
                      <ArrowUpRight className={`h-5 w-5 transition-transform ${hover === i ? "rotate-45 text-hazard" : ""}`} />
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="col-span-4">
                <div className="shadow-hard relative aspect-[4/3] overflow-hidden border-2 border-ink bg-paper-deep">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={CATS[hover].title}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="absolute inset-0"
                    >
                      <Image src={CATS[hover].image} alt={CATS[hover].title} fill sizes="30vw" className="object-cover" />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-zinc-700">{CATS[hover].desc}</p>
              </div>

              <aside className="col-span-3 flex flex-col justify-between border-2 border-ink bg-hazard p-6">
                <div>
                  <p className="text-[12px] font-bold uppercase tracking-[0.18em]">Đơn doanh nghiệp</p>
                  <p className="font-display mt-3 text-2xl font-semibold leading-tight">Nhận in theo yêu cầu cho doanh nghiệp</p>
                  <p className="mt-2 text-sm text-ink/75">Gửi mẫu và số lượng để được tư vấn.</p>
                </div>
                <div className="mt-6 space-y-2">
                  <Link href="/mu-bao-hiem" className="flex items-center justify-between border-2 border-ink bg-ink px-4 py-3 text-[13px] font-bold text-paper transition-colors hover:bg-signal">
                    Xem tất cả sản phẩm <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link href="/#in-theo-yeu-cau" className="flex items-center justify-between border-2 border-ink px-4 py-3 text-[13px] font-bold transition-colors hover:bg-paper">
                    Cách đặt in <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </aside>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/** Giữ phím Tab chạy vòng trong hộp thoại đang mở. */
function trapTab(e: React.KeyboardEvent<HTMLElement>) {
  if (e.key !== "Tab") return;
  const items = [...e.currentTarget.querySelectorAll<HTMLElement>("a[href], button, input")].filter((el) => el.offsetParent !== null);
  const edge = e.shiftKey ? items[0] : items[items.length - 1];
  if (document.activeElement === edge) {
    e.preventDefault();
    (e.shiftKey ? items[items.length - 1] : items[0])?.focus();
  }
}

export function MobileMenu({ open, onClose, wishCount, tel, telLabel }: { open: boolean; onClose: () => void; wishCount: number; tel: string; telLabel: string }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.38, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-50 flex flex-col bg-ink text-paper min-[1360px]:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          onKeyDown={trapTab}
        >
          <div className="flex h-[68px] shrink-0 items-center justify-between border-b-2 border-paper/20 px-4">
            <span className="font-display text-lg font-semibold">Menu</span>
            <button type="button" autoFocus onClick={onClose} aria-label="Đóng menu" className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border-2 border-paper">
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-4 py-6" aria-label="Menu di động" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) onClose(); }}>
            <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.2em] text-hazard">Mũ bảo hiểm</p>
            <ul className="mb-8 border-t border-paper/20">
              <li className="border-b border-paper/20">
                <Link href="/mu-bao-hiem" className="flex items-center gap-4 py-3.5">
                  <span className="font-display w-7 text-sm font-semibold text-hazard">★</span>
                  <span className="font-display flex-1 text-2xl font-semibold">Tất cả sản phẩm</span>
                  <ArrowUpRight className="h-5 w-5 text-hazard" />
                </Link>
              </li>
              <li className="border-b border-paper/20">
                <Link href="/yeu-thich" className="flex items-center gap-4 py-3.5">
                  <Heart className="h-5 w-7 text-hazard" />
                  <span className="font-display flex-1 text-2xl font-semibold">Mẫu đã lưu{wishCount > 0 && ` (${wishCount})`}</span>
                  <ArrowUpRight className="h-5 w-5 text-hazard" />
                </Link>
              </li>
              {CATS.map((c, i) => (
                <motion.li
                  key={c.href}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 + i * 0.04 }}
                  className="border-b border-paper/20"
                >
                  <Link href={c.href} className="flex items-center gap-4 py-3.5">
                    <span className="font-display w-7 text-sm font-semibold text-hazard">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display flex-1 text-2xl font-semibold">{c.title}</span>
                    <ArrowUpRight className="h-5 w-5 text-hazard" />
                  </Link>
                </motion.li>
              ))}
            </ul>
            <p className="mb-1 mt-8 text-[11px] font-bold uppercase tracking-[0.2em] text-hazard">Khu vực, doanh nghiệp & hỗ trợ</p>
            <ul className="space-y-1">
              {[...MOBILE_LINKS, ...LINKS].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex items-center justify-between py-3 text-lg font-semibold">
                    {l.label} <ArrowUpRight className="h-5 w-5 opacity-60" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="shrink-0 border-t-2 border-paper/20 p-4">
            <a href={tel} className="flex h-14 items-center justify-center gap-2 border-2 border-ink bg-hazard text-[15px] font-bold text-ink">
              <Phone className="h-5 w-5" /> Gọi {telLabel}
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SearchOverlay({ open, onClose, onSearch }: { open: boolean; onClose: () => void; onSearch: (t: string) => void }) {
  const [q, setQ] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    onSearch(q.trim());
  }
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink/60 px-4 pt-24"
        >
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={trapTab}
            role="dialog"
            aria-modal="true"
            aria-label="Tìm sản phẩm"
            className="shadow-hard w-full max-w-xl border-2 border-ink bg-paper"
          >
            <form onSubmit={submit} className="flex items-center border-b-2 border-ink px-4">
              <Search className="h-5 w-5" />
              <input
                type="search"
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Tìm sản phẩm"
                placeholder="Tìm tên mũ, mã sản phẩm…"
                className="w-full bg-transparent px-3 py-4 text-[15px] outline-none"
              />
              <button type="button" onClick={onClose} className="cursor-pointer border border-ink/40 px-2 py-0.5 text-[11px] font-bold">
                ESC
              </button>
            </form>
            <SearchSuggest q={q} onPick={onClose} />
            <div className="p-5">
              <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.18em] text-zinc-500">Gợi ý</p>
              <div className="flex flex-wrap gap-2">
                {SEARCH_TAGS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onSearch(t)}
                    className="cursor-pointer border-2 border-ink px-3 py-1.5 text-[13px] font-bold transition-colors hover:bg-hazard"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function DropList({ open, items }: { open: boolean; items: NavLink[] }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.ul
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="absolute left-1/2 top-full z-50 w-[320px] -translate-x-1/2 rounded-3xl border-2 border-ink bg-white p-2 shadow-[0_24px_50px_-20px_rgba(27,26,28,.45)]"
        >
          {items.map((it) => (
            <li key={it.href}>
              <Link href={it.href} className="group flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-paper-deep">
                <span className="mt-1 h-0 w-0 shrink-0 border-x-[7px] border-b-[12px] border-x-transparent border-b-signal transition-transform group-hover:-translate-y-0.5" aria-hidden />
                <span>
                  <span className="font-display block text-[16px] font-semibold normal-case leading-tight tracking-normal">{it.title}</span>
                  <span className="mt-0.5 block text-[13px] font-normal normal-case leading-snug tracking-normal text-zinc-600">{it.desc}</span>
                </span>
              </Link>
            </li>
          ))}
        </motion.ul>
      )}
    </AnimatePresence>
  );
}
