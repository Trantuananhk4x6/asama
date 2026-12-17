"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, useInView, useSpring, useMotionValue, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

/** ScrollProgressBar nằm ở scroll-progress.tsx (không cần framer-motion); giữ tên xuất cũ. */
export { ScrollProgressBar } from "./scroll-progress";

/**
 * Tilt3DCard — interactive 3D perspective card (inspired by React Bits / Magic UI)
 */
export function Tilt3DCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [7, -7]), { stiffness: 260, damping: 24 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-7, 7]), { stiffness: 260, damping: 24 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * FloatingSafetyBadges — animated floating vector badges for the Hero right column
 */
export function FloatingSafetyBadges() {
  const specs = [
    {
      label: "Vỏ ngoài 100% ABS",
      value: "Chịu lực đâm xuyên QCVN",
      delay: 0,
      color: "from-red-500/20 to-orange-500/10 border-red-500/30",
    },
    {
      label: "Lõi xốp EPS 45g/L",
      value: "Hấp thụ xung động đa điểm",
      delay: 0.15,
      color: "from-zinc-800/90 to-zinc-900/90 border-zinc-700",
    },
    {
      label: "Kính âm UV400",
      value: "Trượt 1 chạm • Chống trầy",
      delay: 0.3,
      color: "from-zinc-800/90 to-zinc-900/90 border-zinc-700",
    },
  ];

  return (
    <div className="hidden space-y-3 lg:block">
      {specs.map((item, i) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: item.delay, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.03, x: -4 }}
          className={cn(
            "rounded-2xl border bg-gradient-to-br p-4 backdrop-blur-md shadow-xl",
            item.color
          )}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600/20 text-red-400">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {i === 0 && <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z" />}
                {i === 1 && <circle cx="12" cy="12" r="9" />}
                {i === 2 && <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />}
              </svg>
            </span>
            <div>
              <p className="text-xs font-semibold tracking-wider text-white">{item.label}</p>
              <p className="text-xs text-zinc-300">{item.value}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/**
 * SpotlightCard — inspired by Magic UI & React Bits
 * Smooth cursor-tracking radial glow without layout thrashing.
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(220, 38, 38, 0.12)",
}: {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}) {
  const divRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition-all duration-300 hover:border-red-500/40 hover:shadow-xl hover:shadow-red-500/5",
        className
      )}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 60%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * ShimmerButton — inspired by Magic UI
 * High-converting CTA with subtle light sweep and <50ms tap feedback (great INP).
 */
export function ShimmerButton({
  children,
  className,
  onClick,
  type = "button",
  disabled,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "group relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-full bg-signal px-6 py-3 text-[15px] font-bold text-white transition-colors duration-150 hover:bg-ink disabled:opacity-60 cursor-pointer",
        className
      )}
    >
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

/**
 * FadeInView — inspired by Motion Primitives
 * GPU-accelerated reveal for below-the-fold sections (never hides LCP hero!).
 */
export function FadeInView({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * NumberTicker — inspired by Magic UI
 */
export function NumberTicker({
  value,
  suffix = "",
  className,
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const totalFrames = 28;
    const step = () => {
      frame++;
      const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
      setDisplay(Math.round(value * progress));
      if (frame < totalFrames) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, value]);

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString("vi-VN")}
      {suffix}
    </span>
  );
}

/**
 * MarqueeStrip — infinite smooth trust bar
 */
export function MarqueeStrip({ items }: { items: string[] }) {
  const repeated = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-zinc-800 bg-zinc-950 py-3.5 text-zinc-200">
      <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs font-semibold uppercase tracking-widest">
        {repeated.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
