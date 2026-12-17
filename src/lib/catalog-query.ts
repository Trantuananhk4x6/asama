import type { Product } from "@/db/schema";

/** Bộ lọc, sắp xếp, phân trang của danh mục. Trạng thái nằm trọn trên URL nên chia sẻ, tải lại hay bấm Back đều giữ nguyên. */
export type SortKey = "mac-dinh" | "ten" | "ten-z" | "gia-tang" | "gia-giam";
export type CatalogState = {
  q: string;
  kieu: string[];
  ma: string[];
  mau: string[];
  kinh: "" | "co" | "khong";
  tron: boolean;
  sort: SortKey;
  size: number;
  page: number;
};
export type RawParams = Record<string, string | string[] | undefined>;

export const PAGE_SIZES = [24, 48, 96];
const SORTS: SortKey[] = ["mac-dinh", "ten", "ten-z", "gia-tang", "gia-giam"];

/** Bỏ dấu tiếng Việt để gõ "tre em" vẫn ra "Trẻ em". */
export const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const list = (v: string | string[] | undefined) =>
  [...new Set(first(v).split(",").map((x) => x.trim()).filter(Boolean))].slice(0, 20);

export function parseState(sp: RawParams): CatalogState {
  const sort = first(sp["sap-xep"]) as SortKey;
  const size = Number(first(sp["so-luong"]));
  const page = Number(first(sp.trang));
  const kinh = first(sp.kinh);
  return {
    q: first(sp.q).trim().slice(0, 80),
    kieu: list(sp.kieu),
    ma: list(sp.ma).filter((m) => /^A\d{3}$/.test(m)),
    mau: list(sp.mau),
    kinh: kinh === "co" || kinh === "khong" ? kinh : "",
    tron: first(sp.tron) === "1",
    sort: SORTS.includes(sort) ? sort : "mac-dinh",
    size: PAGE_SIZES.includes(size) ? size : PAGE_SIZES[0],
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** Tạo URL từ trạng thái; đổi bộ lọc thì về trang 1 trừ khi chỉ định trang. */
export function hrefOf(path: string, s: CatalogState, change: Partial<CatalogState> = {}): string {
  const n = { ...s, page: 1, ...change };
  const p: [string, string][] = [];
  if (n.q) p.push(["q", encodeURIComponent(n.q)]);
  if (n.kieu.length) p.push(["kieu", n.kieu.map(encodeURIComponent).join(",")]);
  if (n.ma.length) p.push(["ma", n.ma.map(encodeURIComponent).join(",")]);
  if (n.mau.length) p.push(["mau", n.mau.map(encodeURIComponent).join(",")]);
  if (n.kinh) p.push(["kinh", n.kinh]);
  if (n.tron) p.push(["tron", "1"]);
  if (n.sort !== "mac-dinh") p.push(["sap-xep", n.sort]);
  if (n.size !== PAGE_SIZES[0]) p.push(["so-luong", String(n.size)]);
  if (n.page > 1) p.push(["trang", String(n.page)]);
  return p.length ? `${path}?${p.map(([k, v]) => `${k}=${v}`).join("&")}` : path;
}

export const isFiltered = (s: CatalogState) =>
  !!(s.q || s.kieu.length || s.ma.length || s.mau.length || s.kinh || s.tron);

export const COLORS: { key: string; label: string; hex: string }[] = [
  { key: "den", label: "Đen", hex: "#1b1a1c" },
  { key: "trang", label: "Trắng", hex: "#ffffff" },
  { key: "xam", label: "Xám", hex: "#8b8f96" },
  { key: "bac", label: "Bạc", hex: "#c9ced4" },
  { key: "do", label: "Đỏ", hex: "#d9262c" },
  { key: "cam", label: "Cam", hex: "#ee7623" },
  { key: "vang", label: "Vàng", hex: "#f4c430" },
  { key: "xanh", label: "Xanh", hex: "#2f7d6b" },
  { key: "tim", label: "Tím", hex: "#8d6bb8" },
  { key: "hong", label: "Hồng", hex: "#f08fb0" },
  { key: "tra", label: "Trà", hex: "#8a6a45" },
];
const COLOR_WORDS: Record<string, string> = {
  den: "đen", trang: "trắng", xam: "xám", bac: "bạc", do: "đỏ", cam: "cam", vang: "vàng", xanh: "xanh", tim: "tím", hong: "hồng", tra: "trà",
};

export const isPlain = (p: Product) => /(^|\s)trơn(\s|$)/i.test(p.name);
/** Mã khuôn đứng đầu SKU: A103-65 → A103. */
export const modelCode = (p: Product) => /^A\d{3}/.exec(p.sku)?.[0] ?? "";
/** Chỉ đọc màu ở tên mẫu trơn, mũ xe đạp và kính: tên mũ in thương hiệu có thể chứa chữ màu của công ty. */
export function colorsOf(p: Product): string[] {
  if (!isPlain(p) && p.categorySlug !== "phu-kien" && !p.sku.startsWith("XD-")) return [];
  // "kính đen" trên mũ xe đạp là màu kính, không phải màu vỏ
  const name = p.categorySlug === "xe-dap" ? p.name.replace(/kính\s+\S+/i, "") : p.name;
  const words = new Set(name.toLowerCase().split(/\s+/));
  return Object.keys(COLOR_WORDS).filter((k) => words.has(COLOR_WORDS[k]));
}
export const hasVisor = (p: Product) =>
  p.categorySlug !== "phu-kien" && (p.categorySlug === "kinh-am" || /có kính|kính (âm|trắng|đen)/i.test(p.name));

const visorKnown = (p: Product) => p.categorySlug === "nua-dau" || p.categorySlug === "ba-phan-tu" || p.categorySlug === "tre-em";

export function matchQuery(p: Product, q: string, catName = ""): boolean {
  const hay = fold(`${p.name} ${p.sku} ${catName}`);
  // "nón" và "mũ" là một: tên sản phẩm ghi "Mũ", khách hay gõ "nón"
  return fold(q).split(/\s+/).filter(Boolean).every((t) => hay.includes(t === "non" ? "mu" : t));
}

type Skip = "kieu" | "ma" | "mau" | "kinh" | "tron" | null;
function apply(all: Product[], s: CatalogState, names: Record<string, string>, skip: Skip): Product[] {
  return all.filter(
    (p) =>
      (!s.q || matchQuery(p, s.q, names[p.categorySlug])) &&
      (skip === "kieu" || !s.kieu.length || s.kieu.includes(p.categorySlug)) &&
      (skip === "ma" || !s.ma.length || s.ma.includes(modelCode(p))) &&
      (skip === "mau" || !s.mau.length || colorsOf(p).some((c) => s.mau.includes(c))) &&
      (skip === "kinh" || !s.kinh || hasVisor(p) === (s.kinh === "co")) &&
      (skip === "tron" || !s.tron || isPlain(p)),
  );
}

export type Option = { key: string; label: string; n: number; hex?: string };
export type CatalogResult = {
  items: Product[];
  total: number;
  pages: number;
  page: number;
  from: number;
  to: number;
  hasPrices: boolean;
  facets: { kieu: Option[]; ma: Option[]; mau: Option[]; kinh: Option[]; tron: number };
};

function tally(rows: Product[], keys: (p: Product) => string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const p of rows) for (const k of keys(p)) if (k) m.set(k, (m.get(k) ?? 0) + 1);
  return m;
}

export function runQuery(all: Product[], s: CatalogState, names: Record<string, string>): CatalogResult {
  const rows = apply(all, s, names, null);
  const collator = new Intl.Collator("vi", { numeric: true });
  // Mẫu chưa có giá luôn đứng sau mẫu có giá khi sắp theo giá
  const price = (p: Product, up: boolean) => (p.price > 0 ? p.price : up ? Infinity : -1);
  if (s.sort === "ten") rows.sort((a, b) => collator.compare(a.name, b.name));
  if (s.sort === "ten-z") rows.sort((a, b) => collator.compare(b.name, a.name));
  if (s.sort === "gia-tang") rows.sort((a, b) => (price(a, true) === price(b, true) ? 0 : price(a, true) - price(b, true)));
  if (s.sort === "gia-giam") rows.sort((a, b) => price(b, false) - price(a, false));

  const pages = Math.max(1, Math.ceil(rows.length / s.size));
  const page = Math.min(s.page, pages);
  const start = (page - 1) * s.size;

  const kieu = tally(apply(all, s, names, "kieu"), (p) => [p.categorySlug]);
  const ma = tally(apply(all, s, names, "ma"), (p) => [modelCode(p)]);
  const mau = tally(apply(all, s, names, "mau"), colorsOf);
  const visorRows = apply(all, s, names, "kinh");
  const withVisor = visorRows.filter(hasVisor).length;
  const opts = (m: Map<string, number>, chosen: string[], label: (k: string) => string): Option[] =>
    [...new Set([...m.keys(), ...chosen])].map((k) => ({ key: k, label: label(k), n: m.get(k) ?? 0 }));

  return {
    items: rows.slice(start, start + s.size),
    total: rows.length,
    pages,
    page,
    from: rows.length ? start + 1 : 0,
    to: Math.min(start + s.size, rows.length),
    hasPrices: all.some((p) => p.price > 0),
    facets: {
      kieu: Object.keys(names).filter((k) => kieu.has(k) || s.kieu.includes(k)).map((k) => ({ key: k, label: names[k], n: kieu.get(k) ?? 0 })),
      ma: opts(ma, s.ma, (k) => k).sort((a, b) => collator.compare(a.key, b.key)),
      mau: COLORS.filter((c) => mau.has(c.key) || s.mau.includes(c.key)).map((c) => ({ ...c, n: mau.get(c.key) ?? 0 })),
      kinh: all.some(visorKnown)
        ? [
            { key: "co", label: "Có kính", n: withVisor },
            { key: "khong", label: "Không kính", n: visorRows.length - withVisor },
          ]
        : [],
      tron: apply(all, s, names, "tron").filter(isPlain).length,
    },
  };
}

/** Dãy số trang rút gọn: 1 … 4 5 6 … 15. */
export function pageWindow(page: number, pages: number): (number | "…")[] {
  const keep = [...new Set([1, 2, page - 1, page, page + 1, pages - 1, pages])]
    .filter((n) => n >= 1 && n <= pages && (pages <= 7 || n === 1 || n === pages || Math.abs(n - page) <= 1 || (page <= 3 && n <= 3) || (page >= pages - 2 && n >= pages - 2)))
    .sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  for (const n of pages <= 7 ? Array.from({ length: pages }, (_, i) => i + 1) : keep) {
    const last = out[out.length - 1];
    if (typeof last === "number" && n - last === 2) out.push(last + 1);
    else if (typeof last === "number" && n - last > 2) out.push("…");
    out.push(n);
  }
  return out;
}
