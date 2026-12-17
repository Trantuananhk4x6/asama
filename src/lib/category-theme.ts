/** Màu sân khấu và ảnh mũ tách nền của từng danh mục, cùng bảng màu với banner trang chủ. */
export type CategoryTheme = {
  label: string;
  /** Vùng sáng sau mũ, màu nền chính, màu chữ. */
  light: string;
  base: string;
  fg: string;
  img: string;
};

const PAPER = "#faf8f5";
const INK = "#1b1a1c";

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  "kinh-am": { label: "Kính âm", light: "#e2474a", base: "#bf1f26", fg: PAPER, img: "/images/hero/visor-navy.webp" },
  "nua-dau": { label: "Nửa đầu", light: "#3d6291", base: "#1c3557", fg: PAPER, img: "/images/hero/half-red.webp" },
  "ba-phan-tu": { label: "3/4 đầu", light: "#35847c", base: "#12544f", fg: PAPER, img: "/images/hero/three-quarter-clear.webp" },
  fullface: { label: "Fullface", light: "#f7eee0", base: "#dccbb2", fg: INK, img: "/images/hero/fullface-black.webp" },
  "tre-em": { label: "Trẻ em", light: "#3b88c6", base: "#155a94", fg: PAPER, img: "/images/hero/kids-yellow.webp" },
  "xe-dap": { label: "Xe đạp", light: "#8a4a72", base: "#5a2a4a", fg: PAPER, img: "/images/hero/bike-pink.webp" },
  "phu-kien": { label: "Kính mũ", light: "#f3c25a", base: "#dfa23a", fg: INK, img: "/images/hero/pilot-goggles.webp" },
};

export const ALL_THEME: CategoryTheme = { label: "Tất cả", light: "#ffffff", base: "#e6ddd0", fg: INK, img: "" };

export const themeOf = (slug: string): CategoryTheme => CATEGORY_THEMES[slug] ?? ALL_THEME;
