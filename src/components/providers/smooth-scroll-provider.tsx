"use client";

import { MotionConfig } from "framer-motion";

/**
 * Dùng cuộn mặc định của trình duyệt. Thư viện cuộn mượt trước đây tiếp tục kéo trang về
 * vị trí cũ khi chuyển trang, khiến trang mới mở ở lưng chừng.
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
