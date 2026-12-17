"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

/**
 * Link không tải trước khi vừa hiện trên màn hình, chỉ tải trước khi khách có ý bấm
 * (rê chuột, chạm, focus). Dùng cho liên kết về trang nặng có mặt ở mọi trang (trang chủ).
 */
export function IntentLink({ href, onPointerEnter, onTouchStart, onFocus, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter();
  const warm = () => router.prefetch(href);
  return (
    <Link
      {...rest}
      href={href}
      prefetch={false}
      onPointerEnter={(e) => { warm(); onPointerEnter?.(e); }}
      onTouchStart={(e) => { warm(); onTouchStart?.(e); }}
      onFocus={(e) => { warm(); onFocus?.(e); }}
    />
  );
}
