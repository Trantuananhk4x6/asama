import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";
import { SITE_CONFIG } from "@/lib/site-config";
import { buildOrganizationSchema, buildWebSiteSchema } from "@/lib/schema-jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import { StoreProvider } from "@/components/providers/store-provider";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll-provider";

// Phông tự lưu (cùng tệp Google Fonts mà next/font/google tải về), chỉ hai bộ "latin" và "vietnamese".
// next/font/google còn khai bộ "latin-ext" có unicode-range chồng lên chữ Việt (Đ, ă, ơ, ư, ỳ…), làm
// trình duyệt tải thêm ~117 KB phông chỉ để vẽ lại đúng những nét đã có trong bộ "vietnamese".
// next/font chỉ nhận giá trị viết thẳng nên hai dải unicode-range được lặp lại ở từng khai báo.
// Tệp Archivo đã cắt trục độ đậm còn 600–800 (mọi chữ tiêu đề trong site dùng 600/700/800), giữ nguyên trục độ rộng 62–125.
// Archivo: chữ thể thao, có trục độ rộng (từ siêu hẹp đến giãn), dùng cho tiêu đề kiểu biển hiệu / tem đua.
const displayLatin = localFont({
  src: "../fonts/archivo-latin.woff2",
  weight: "600 800",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "62% 125%" },
    { prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
  ],
});
const displayViet = localFont({
  src: "../fonts/archivo-vi.woff2",
  weight: "600 800",
  display: "swap",
  declarations: [
    { prop: "font-stretch", value: "62% 125%" },
    { prop: "unicode-range", value: "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB" },
  ],
});
const bodyLatin = localFont({
  src: [
    { path: "../fonts/bvp-400-latin.woff2", weight: "400", style: "normal" },
    { path: "../fonts/bvp-500-latin.woff2", weight: "500", style: "normal" },
    { path: "../fonts/bvp-600-latin.woff2", weight: "600", style: "normal" },
    { path: "../fonts/bvp-700-latin.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  // Không preload: chữ thân có phông dự phòng đã chỉnh cỡ nên đổi phông gần như không xô lệch; nhường băng thông đầu trang cho Archivo (tiêu đề lớn đổi phông làm xô bố cục).
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});
const bodyViet = localFont({
  src: [
    { path: "../fonts/bvp-400-vi.woff2", weight: "400", style: "normal" },
    { path: "../fonts/bvp-500-vi.woff2", weight: "500", style: "normal" },
    { path: "../fonts/bvp-600-vi.woff2", weight: "600", style: "normal" },
    { path: "../fonts/bvp-700-vi.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  preload: false,
  declarations: [{ prop: "unicode-range", value: "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB" }],
});

/** Biến phông giữ nguyên tên cũ (--font-display, --font-body) cho globals.css. */
const fontVars = {
  "--font-display": `${displayLatin.style.fontFamily}, ${displayViet.style.fontFamily}`,
  "--font-body": `${bodyLatin.style.fontFamily}, ${bodyViet.style.fontFamily}`,
} as React.CSSProperties;

export const viewport: Viewport = {
  themeColor: "#ede8dd",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    images: [{ url: "/images/hero-main.jpg", width: 1200, height: 675, alt: "Nón Bảo Hiểm Đồng Nai" }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" style={fontVars}>
      <body className="min-h-screen font-sans antialiased">
        <a href="#noi-dung" className="sr-only z-[100] rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Bỏ qua tới nội dung</a>
        <JsonLd data={buildOrganizationSchema()} />
        <JsonLd data={buildWebSiteSchema()} />
        <SmoothScrollProvider>
          <StoreProvider>
            {children}
            <Toaster position="top-center" offset={84} mobileOffset={{ top: 76 }} richColors />
          </StoreProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
