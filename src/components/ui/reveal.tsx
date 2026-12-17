import type { CSSProperties, ReactNode } from "react";

/*
  Hiện dần khi cuộn tới, chỉ bằng CSS (animation-timeline: view()).
  Không cần JavaScript; trình duyệt không hỗ trợ hoặc người dùng bật giảm chuyển động
  thì nội dung hiện ngay, không bao giờ bị ẩn.
*/

/** Tiêu đề nhiều dòng (tách bằng \n), hiện dần khi cuộn tới. */
export function WordReveal({
  text,
  className = "",
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: "span" | "h1" | "h2" | "h3";
}) {
  return (
    <Tag className={`reveal block ${className}`}>
      {text.split("\n").map((line, i) => (
        <span key={i} className="block">{line}</span>
      ))}
    </Tag>
  );
}

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={`reveal ${className}`} style={delay ? ({ "--reveal-shift": `${Math.round(delay * 120)}px` } as CSSProperties) : undefined}>
      {children}
    </div>
  );
}

export function Ticker({
  items,
  reverse = false,
  className = "",
}: {
  items: string[];
  reverse?: boolean;
  className?: string;
}) {
  const row = (k: string) => (
    <div className="flex shrink-0 items-center" aria-hidden={k === "b"}>
      {items.map((t, i) => (
        <span key={`${k}${i}`} className="flex items-center whitespace-nowrap">
          <span className="px-6">{t}</span>
          <svg aria-hidden viewBox="0 0 20 18" className="h-[0.42em] w-auto fill-signal"><path d="M10 0 20 18H0z" /></svg>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className={reverse ? "animate-marquee-rev" : "animate-marquee"}>
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}
