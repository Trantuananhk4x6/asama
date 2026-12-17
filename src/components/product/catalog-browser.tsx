"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type MouseEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import {
  COLORS, PAGE_SIZES, hrefOf, isFiltered, pageWindow,
  type CatalogResult, type CatalogState, type Option, type SortKey,
} from "@/lib/catalog-query";

type Go = (change: Partial<CatalogState>) => void;
type Ctx = { path: string; state: CatalogState; go: Go };

/** Lưới sản phẩm có lọc, sắp xếp, phân trang. Mỗi lựa chọn là một liên kết thật, trạng thái nằm trên URL. */
export function CatalogBrowser({ path, state, result, categoryNames }: {
  path: string;
  state: CatalogState;
  result: CatalogResult;
  categoryNames: Record<string, string>;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [sheet, setSheet] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const toTop = useRef(false);

  const go: Go = (change) => {
    toTop.current = change.page !== undefined;
    start(() => router.push(hrefOf(path, state, change), { scroll: false }));
  };

  // Đổi trang thì đưa về đầu lưới; đổi bộ lọc thì giữ nguyên chỗ đang xem.
  useEffect(() => {
    if (!toTop.current) return;
    toTop.current = false;
    top.current?.scrollIntoView({ block: "start" });
  }, [result]);

  const ctx: Ctx = { path, state, go };
  const filters = <Filters ctx={ctx} result={result} />;
  const active = activeChips(state, categoryNames);

  return (
    <div ref={top} className="scroll-mt-24 lg:grid lg:grid-cols-[232px_1fr] lg:gap-10">
      <aside aria-label="Bộ lọc" className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 pr-2" data-lenis-prevent>{filters}</div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <SearchBox key={state.q} ctx={ctx} />
          <button type="button" onClick={() => setSheet(true)} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-[14px] font-semibold lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Bộ lọc{active.length > 0 && ` (${active.length})`}
          </button>
          <Picker label="Sắp xếp" value={state.sort} onChange={(v) => go({ sort: v as SortKey })} options={[
            ["mac-dinh", "Mặc định"], ["ten", "Tên A → Z"], ["ten-z", "Tên Z → A"],
            ...(result.hasPrices ? [["gia-tang", "Giá thấp → cao"], ["gia-giam", "Giá cao → thấp"]] as [string, string][] : []),
          ]} />
        </div>

        <div className="mt-4 flex min-h-8 flex-wrap items-center gap-2 text-[14px]">
          <p role="status" className="mr-2 text-zinc-600">
            {result.total ? <>Đang xem <strong className="text-ink">{result.from}–{result.to}</strong> trong <strong className="text-ink">{result.total}</strong> mẫu</> : "Không có mẫu nào khớp"}
          </p>
          {active.map((c) => (
            <NavLink key={c.label} ctx={ctx} change={c.change} aria-label={`Bỏ lọc ${c.label}`} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink pl-3 pr-2 text-[13px] font-semibold text-paper hover:bg-signal">
              {c.label} <X className="h-3.5 w-3.5" />
            </NavLink>
          ))}
          {active.length > 1 && <NavLink ctx={ctx} change={CLEAR} className="px-1 font-semibold underline underline-offset-4 hover:text-signal">Xóa tất cả</NavLink>}
        </div>

        {result.total === 0 ? (
          <div className="mt-6 rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center">
            <p className="font-display text-2xl font-semibold">Chưa tìm thấy mẫu phù hợp</p>
            <p className="mx-auto mt-2 max-w-md text-[15px] text-zinc-600">Thử bỏ bớt bộ lọc hoặc tìm bằng mã mũ như A103. Bạn cũng có thể gửi ảnh mẫu cần tìm để xưởng tư vấn.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {isFiltered(state) && <NavLink ctx={ctx} change={CLEAR} className="inline-flex h-12 items-center rounded-full bg-ink px-6 font-bold text-paper hover:bg-signal">Xóa bộ lọc</NavLink>}
              <Link href="/lien-he" className="inline-flex h-12 items-center rounded-full border border-ink px-6 font-bold hover:bg-ink hover:text-paper">Nhờ xưởng tìm giúp</Link>
            </div>
          </div>
        ) : (
          <ul aria-busy={pending} className={`mt-4 grid grid-cols-2 gap-3 transition-opacity duration-200 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 ${pending ? "opacity-45" : ""}`}>
            {result.items.map((p, i) => <li key={p.slug}><ProductCard product={p} priority={i < 4} /></li>)}
          </ul>
        )}

        {result.total > PAGE_SIZES[0] && (
          <div className="mt-10 flex flex-col items-center gap-5 border-t border-zinc-200 pt-6 sm:flex-row sm:justify-between">
            <Pagination ctx={ctx} page={result.page} pages={result.pages} />
            <Picker label="Mỗi trang" value={String(state.size)} onChange={(v) => go({ size: Number(v) })} options={PAGE_SIZES.map((n) => [String(n), `${n} mẫu`])} />
          </div>
        )}
      </div>

      {sheet && <FilterSheet total={result.total} onClose={() => setSheet(false)}>{filters}</FilterSheet>}
    </div>
  );
}

const CLEAR: Partial<CatalogState> = { q: "", kieu: [], ma: [], mau: [], kinh: "", tron: false };
const without = (l: string[], k: string) => l.filter((x) => x !== k);
const toggle = (l: string[], k: string) => (l.includes(k) ? without(l, k) : [...l, k]);

function activeChips(s: CatalogState, names: Record<string, string>): { label: string; change: Partial<CatalogState> }[] {
  return [
    ...(s.q ? [{ label: `“${s.q}”`, change: { q: "" } }] : []),
    ...s.kieu.map((k) => ({ label: names[k] ?? k, change: { kieu: without(s.kieu, k) } })),
    ...(s.kinh ? [{ label: s.kinh === "co" ? "Có kính" : "Không kính", change: { kinh: "" as const } }] : []),
    ...(s.tron ? [{ label: "Mũ trơn", change: { tron: false } }] : []),
    ...s.mau.map((k) => ({ label: COLORS.find((c) => c.key === k)?.label ?? k, change: { mau: without(s.mau, k) } })),
    ...s.ma.map((k) => ({ label: k, change: { ma: without(s.ma, k) } })),
  ];
}

/** Liên kết đổi trạng thái: vẫn mở được tab mới, bấm thường thì chuyển mượt không tải lại. */
function NavLink({ ctx, change, children, ...rest }: {
  ctx: Ctx; change: Partial<CatalogState>; children: ReactNode; className?: string; rel?: string;
  "aria-label"?: string; "aria-current"?: "page" | "true";
}) {
  return (
    <Link
      href={hrefOf(ctx.path, ctx.state, change)}
      prefetch={false}
      scroll={false}
      onClick={(e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        ctx.go(change);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}

function SearchBox({ ctx }: { ctx: Ctx }) {
  const [v, setV] = useState(ctx.state.q);
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); ctx.go({ q: v.trim() }); }} className="relative w-full sm:w-auto sm:flex-1">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
      <input
        type="search"
        value={v}
        onChange={(e) => setV(e.target.value)}
        enterKeyHint="search"
        placeholder="Tìm tên hoặc mã mũ, ví dụ A103"
        aria-label="Tìm trong danh mục"
        className="h-11 w-full rounded-full border border-zinc-300 bg-white pl-11 pr-20 text-[16px] outline-none focus:border-ink sm:text-[15px]"
      />
      <button type="submit" className="absolute right-1 top-1 h-9 cursor-pointer rounded-full bg-ink px-4 text-[13px] font-bold text-paper hover:bg-signal">Tìm</button>
    </form>
  );
}

function Picker({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="inline-flex h-11 items-center gap-2 rounded-full border border-zinc-300 bg-white pl-4 pr-2 text-[14px] focus-within:border-ink">
      <span className="text-zinc-600">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-full cursor-pointer bg-transparent pr-1 font-semibold outline-none">
        {options.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
      </select>
    </label>
  );
}

function Filters({ ctx, result }: { ctx: Ctx; result: CatalogResult }) {
  const { state: s } = ctx;
  const f = result.facets;
  return (
    <div className="divide-y divide-zinc-200">
      {f.kieu.length > 1 && (
        <Group title="Dòng mũ">{f.kieu.map((o) => <Row key={o.key} ctx={ctx} o={o} on={s.kieu.includes(o.key)} change={{ kieu: toggle(s.kieu, o.key) }} />)}</Group>
      )}
      {f.kinh.length > 0 && (
        <Group title="Kính chắn gió">{f.kinh.map((o) => <Row key={o.key} ctx={ctx} o={o} on={s.kinh === o.key} change={{ kinh: s.kinh === o.key ? "" : (o.key as "co" | "khong") }} />)}</Group>
      )}
      {(f.tron > 0 || s.tron) && (
        <Group title="Kiểu in"><Row ctx={ctx} o={{ key: "tron", label: "Mũ trơn, chưa in", n: f.tron }} on={s.tron} change={{ tron: !s.tron }} /></Group>
      )}
      {f.mau.length > 1 && (
        <Group title="Màu" note="Chỉ áp dụng cho mũ trơn, mũ xe đạp và kính">
          {f.mau.map((o) => <Row key={o.key} ctx={ctx} o={o} on={s.mau.includes(o.key)} change={{ mau: toggle(s.mau, o.key) }} />)}
        </Group>
      )}
      {f.ma.length > 1 && (
        <Group title="Mã khuôn mũ">{f.ma.map((o) => <Row key={o.key} ctx={ctx} o={o} on={s.ma.includes(o.key)} change={{ ma: toggle(s.ma, o.key) }} />)}</Group>
      )}
      {f.kieu.length <= 1 && !f.kinh.length && f.mau.length <= 1 && f.ma.length <= 1 && (
        <p className="py-4 text-[14px] leading-relaxed text-zinc-600">Dòng này ít mẫu nên chưa cần bộ lọc. Bạn có thể tìm theo tên hoặc mã.</p>
      )}
    </div>
  );
}

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <details open className="group py-4 first:pt-0">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-bold [&::-webkit-details-marker]:hidden">
        {title} <ChevronRight className="h-4 w-4 rotate-90 transition-transform group-open:-rotate-90" />
      </summary>
      {note && <p className="mt-1 text-[12px] leading-snug text-zinc-600">{note}</p>}
      <ul className="mt-2">{children}</ul>
    </details>
  );
}

function Row({ ctx, o, on, change }: { ctx: Ctx; o: Option; on: boolean; change: Partial<CatalogState> }) {
  const body = (
    <>
      <span aria-hidden className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border ${on ? "border-signal bg-signal text-white" : "border-zinc-400 bg-white"}`}>
        {on && <svg viewBox="0 0 12 12" className="h-3 w-3"><path d="M2 6.5 4.8 9 10 3.2" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}
      </span>
      {o.hex && <span aria-hidden className="h-4 w-4 rounded-full border border-ink/25" style={{ background: o.hex }} />}
      <span className={`flex-1 ${on ? "font-semibold" : ""}`}>{o.label}</span>
      <span className="text-[13px] tabular-nums text-zinc-500">{o.n}</span>
    </>
  );
  const cls = "flex min-h-11 items-center gap-2.5 text-[15px] lg:min-h-9 lg:text-[14px]";
  return (
    <li>
      {o.n || on ? (
        <NavLink ctx={ctx} change={change} rel="nofollow" aria-current={on ? "true" : undefined} className={`${cls} hover:text-signal`}>{body}</NavLink>
      ) : (
        <span className={`${cls} opacity-45`}>{body}</span>
      )}
    </li>
  );
}

function Pagination({ ctx, page, pages }: { ctx: Ctx; page: number; pages: number }) {
  if (pages < 2) return <span />;
  const box = "grid h-11 min-w-9 place-items-center rounded-full px-1.5 text-[15px] font-semibold tabular-nums sm:min-w-11";
  const arrow = (to: number, label: string, Icon: typeof ChevronLeft) =>
    to < 1 || to > pages
      ? <span aria-hidden className={`${box} text-zinc-300`}><Icon className="h-5 w-5" /></span>
      : <NavLink ctx={ctx} change={{ page: to }} aria-label={label} className={`${box} hover:bg-zinc-200`}><Icon className="h-5 w-5" /></NavLink>;
  return (
    <nav aria-label="Phân trang" className="flex items-center gap-0.5 sm:gap-1">
      {arrow(page - 1, "Trang trước", ChevronLeft)}
      {pageWindow(page, pages).map((n, i) =>
        n === "…" ? (
          <span key={`gap${i}`} aria-hidden className={`${box} min-w-6! text-zinc-500`}>…</span>
        ) : (
          <NavLink key={n} ctx={ctx} change={{ page: n }} aria-label={`Trang ${n}`} aria-current={n === page ? "page" : undefined} className={`${box} ${n === page ? "bg-ink text-paper" : "hover:bg-zinc-200"}`}>{n}</NavLink>
        ),
      )}
      {arrow(page + 1, "Trang sau", ChevronRight)}
    </nav>
  );
}

function FilterSheet({ total, onClose, children }: { total: number; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="Bộ lọc"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-3xl bg-paper p-0 text-ink backdrop:bg-ink/55 lg:hidden"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3">
          <p className="text-[17px] font-bold">Bộ lọc</p>
          <button type="button" onClick={onClose} aria-label="Đóng bộ lọc" className="grid h-11 w-11 cursor-pointer place-items-center rounded-full"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4" data-lenis-prevent>{children}</div>
        <div className="border-t border-zinc-200 p-4">
          <button type="button" onClick={onClose} className="h-12 w-full cursor-pointer rounded-full bg-ink font-bold text-paper">Xem {total} mẫu</button>
        </div>
      </div>
    </dialog>
  );
}
