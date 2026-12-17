"use client";

import { useEffect, useRef } from "react";

/**
 * Thanh tiến độ cuộn đỏ ở mép trên. Bản không cần framer-motion (bố cục chung của cửa hàng
 * không phải tải cả thư viện chuyển động chỉ vì thanh này): lò xo nhỏ tự viết, cùng độ cứng/giảm chấn.
 */
export function ScrollProgressBar() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const K = 180, C = 30; // stiffness, damping (khối lượng 1) như useSpring cũ
    let x = 0, v = 0, target = 0, raf = 0, last = 0;
    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };
    const tick = (t: number) => {
      const dt = Math.min(0.064, last ? (t - last) / 1000 : 1 / 60);
      last = t;
      // tích phân nhiều bước nhỏ cho ổn định
      for (let i = 0; i < 4; i++) {
        const h = dt / 4;
        v += (K * (target - x) - C * v) * h;
        x += v * h;
      }
      if (Math.abs(target - x) < 0.001 && Math.abs(v) < 0.001) {
        x = target;
        v = 0;
        raf = 0;
        last = 0;
      } else {
        raf = requestAnimationFrame(tick);
      }
      el.style.transform = `scaleX(${x})`;
    };
    const onScroll = () => {
      target = read();
      if (!raf) raf = requestAnimationFrame(tick);
    };
    x = target = read();
    el.style.transform = `scaleX(${x})`;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transform: "scaleX(0)" }}
      className="fixed left-0 right-0 top-0 z-50 h-0.5 origin-left bg-signal"
    />
  );
}
