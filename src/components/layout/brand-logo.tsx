import { SITE_CONFIG } from "@/lib/site-config";

/** Logo chữ + biểu tượng tam giác, vẽ bằng SVG để luôn sắc nét. */
export function BrandLogo({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  const ink = dark ? "#faf8f5" : "#1b1a1c";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} role="img" aria-label={SITE_CONFIG.name}>
      <svg width="38" height="34" viewBox="0 0 38 34" aria-hidden="true" className="shrink-0">
        <polygon points="19,1 37,33 1,33" fill="#d9262c" />
        <polygon points="19,14 28,30 10,30" fill={dark ? "#1b1a1c" : "#faf8f5"} />
        <polygon points="1,33 12,33 6.5,23" fill="#ffc933" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-bold uppercase tracking-[0.04em]" style={{ color: ink }}>
          Nón bảo hiểm
        </span>
        <span className="font-display mt-1 text-[22px] font-extrabold uppercase leading-none tracking-[0.02em] text-[#d9262c]">
          Đồng Nai
        </span>
      </span>
    </span>
  );
}
