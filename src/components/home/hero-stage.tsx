"use client";

import { motion, type TargetAndTransition } from "framer-motion";

/** Điểm nhấn trên mũ, toạ độ % theo ô vuông chứa ảnh. `side` là phía đặt nhãn. */
export type Spot = { x: number; y: number; text: string; side: "left" | "right" };
export type Entrance = keyof typeof ENTRANCES;

/** Mỗi dòng mũ một kiểu ra sân khấu riêng, hợp với tính cách của nó. */
export const ENTRANCES = {
  /** Rơi từ trên xuống, nhún nhẹ rồi đứng yên. */
  drop: { y: ["-115%", "0%", "-7%", "0%"], rotate: [-18, 3, -2, 0], scaleX: [1, 1.05, 1, 1], scaleY: [1, 0.93, 1.02, 1], opacity: [0, 1, 1, 1], transition: { duration: 1, times: [0, 0.5, 0.74, 1], ease: ["easeIn", "easeOut", "easeInOut"] } },
  /** Xoay như trên bàn trưng bày. */
  turn: { rotateY: [-200, 18, -5, 0], scale: [0.7, 1.04, 1, 1], opacity: [0, 1, 1, 1], transition: { duration: 1.15, times: [0, 0.62, 0.84, 1], ease: "easeOut" } },
  /** Lăn tròn từ phải vào, lắc lư rồi dừng. */
  roll: { x: ["125%", "-5%", "2%", "0%"], rotate: [400, -13, 5, 0], opacity: [0, 1, 1, 1], transition: { duration: 1.25, times: [0, 0.64, 0.84, 1], ease: ["easeOut", "easeInOut", "easeInOut"] } },
  /** Lao thẳng từ xa tới, mờ tốc độ rồi phanh lại. */
  rush: { scale: [0.12, 1.2, 0.97, 1], x: ["48%", "-5%", "1%", "0%"], rotate: [14, -6, 1.5, 0], filter: ["blur(14px)", "blur(5px)", "blur(0px)", "blur(0px)"], opacity: [0, 1, 1, 1], transition: { duration: 0.95, times: [0, 0.5, 0.78, 1], ease: ["easeIn", "easeOut", "easeInOut"] } },
  /** Nhảy tưng từng bước vào. */
  hop: { x: ["85%", "50%", "20%", "0%", "0%", "0%"], y: ["0%", "-30%", "0%", "-17%", "0%", "0%"], rotate: [18, -10, 8, -5, 2, 0], opacity: [0, 1, 1, 1, 1, 1], transition: { duration: 1.2, times: [0, 0.22, 0.44, 0.66, 0.86, 1], ease: "easeInOut" } },
} satisfies Record<string, TargetAndTransition>;

/** Về tư thế chuẩn ở các trục mà kiểu ra sân khấu không đụng tới. */
export const REST = { x: "0%", y: "0%", rotate: 0, rotateY: 0, scale: 1, scaleX: 1, scaleY: 1, filter: "blur(0px)", opacity: 1 };
export const GONE: TargetAndTransition = { x: "-70%", y: "0%", rotate: -22, rotateY: 0, scale: 0.72, scaleX: 1, scaleY: 1, filter: "blur(6px)", opacity: 0, transition: { duration: 0.34, ease: "easeIn" } };

// [trên %, dài %, trễ giây, đậm] — cố định để máy chủ và trình duyệt vẽ giống nhau
const WIND: [number, number, number, number][] = [
  [10, 34, 0.02, 2], [19, 58, 0.16, 3], [28, 26, 0.08, 2], [37, 70, 0.24, 2], [46, 40, 0, 4],
  [55, 62, 0.19, 2], [64, 30, 0.1, 3], [73, 54, 0.28, 2], [84, 38, 0.05, 2],
];

/** Vòng sáng bung ra lúc mũ tới nơi, kèm luồng gió cho mũ đường dài. */
export function Burst({ wind, at }: { wind: boolean; at: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {[0, 0.14].map((d) => (
        <motion.span
          key={d}
          className="absolute left-1/2 top-1/2 aspect-square w-[62%] rounded-full border-2 border-current"
          style={{ x: "-50%", y: "-50%" }}
          initial={{ scale: 0.35, opacity: 0 }}
          animate={{ scale: 1.75, opacity: [0, 0.5, 0] }}
          transition={{ duration: 1, delay: at + d, ease: "easeOut" }}
        />
      ))}
      {wind && WIND.map(([top, w, delay, h]) => (
        <motion.span
          key={top}
          className="absolute left-full rounded-full bg-current"
          style={{ top: `${top}%`, width: `${w}%`, height: h }}
          initial={{ x: "0%", opacity: 0 }}
          animate={{ x: `${-(22000 / w)}%`, opacity: [0, 0.55, 0.55, 0] }}
          transition={{ duration: 0.62, delay, ease: "linear", repeat: 1, repeatDelay: 0.12 }}
        />
      ))}
    </div>
  );
}

/** Vệt sáng quét qua vỏ mũ: lấy chính ảnh mũ làm mặt nạ nên không tràn ra nền. */
export function Sheen({ img, at }: { img: string; at: number }) {
  const mask = `url(${img}) center / contain no-repeat`;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" style={{ mask, WebkitMask: mask }}>
      <motion.span
        className="absolute -inset-y-[20%] left-0 w-[38%] bg-gradient-to-r from-transparent via-white/65 to-transparent"
        initial={{ x: "-140%", skewX: -18 }}
        animate={{ x: "330%", skewX: -18 }}
        transition={{ duration: 0.95, delay: at, ease: "easeInOut" }}
      />
    </div>
  );
}

/** Chú thích chỉ thẳng vào bộ phận của mũ; chỉ hiện trên màn hình rộng. */
export function Callouts({ spots, at }: { spots: Spot[]; at: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 hidden lg:block">
      {spots.map((s, i) => {
        const left = s.side === "left";
        const delay = at + i * 0.16;
        return (
          <div key={s.text} className="absolute hidden xl:block" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <motion.span className="absolute -left-[7px] -top-[7px] h-3.5 w-3.5 rounded-full border-2 border-(--stage) bg-(--fg)" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 16, delay }} />
            <div className={`absolute top-0 flex -translate-y-1/2 items-center ${left ? "right-2 flex-row-reverse" : "left-2"}`}>
              <motion.span className={`h-0.5 w-9 bg-(--fg) xl:w-12 ${left ? "origin-right" : "origin-left"}`} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.28, delay: delay + 0.1 }} />
              <motion.span className="whitespace-nowrap rounded-full bg-(--fg) px-3.5 py-1.5 text-[14px] font-bold text-(--stage)" initial={{ opacity: 0, x: left ? 12 : -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: delay + 0.26 }}>{s.text}</motion.span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
