import type { NextRequest } from "next/server";

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 5000;
const buckets = new Map<string, Bucket>();

function pruneExpired(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
  // If still above cap, evict oldest entries
  if (buckets.size >= MAX_BUCKETS) {
    const toDelete = buckets.size - Math.floor(MAX_BUCKETS * 0.8);
    let deleted = 0;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      if (++deleted >= toDelete) break;
    }
  }
}

/**
 * Chỉ tin header chuyển tiếp IP khi chạy sau proxy đáng tin cậy.
 * - Vercel đặt `x-vercel-forwarded-for` ở biên, client không giả mạo được -> chỉ tin khi VERCEL=1.
 * - Tự host sau nginx/LB: đặt TRUST_PROXY_HEADERS=1 (và proxy phải GHI ĐÈ x-forwarded-for/x-real-ip).
 * - Mặc định (ví dụ `next start` trần, không proxy): BỎ QUA header do client gửi, dồn chung một bucket
 *   để kẻ tấn công không thể lách rate-limit/brute-force bằng cách giả X-Real-IP / X-Forwarded-For.
 */
export function getClientIp(req: NextRequest): string {
  const vercelIp = req.headers.get("x-vercel-forwarded-for");
  if (vercelIp && process.env.VERCEL === "1") return vercelIp.split(",")[0].trim().slice(0, 64);

  if (process.env.TRUST_PROXY_HEADERS === "1") {
    const realIp = req.headers.get("x-real-ip");
    if (realIp) return realIp.trim().slice(0, 64);

    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  }

  return "direct";
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
  headers: Record<string, string>;
}

/**
 * Bounded in-memory fixed-window rate limiter per route bucket + client IP.
 * Suitable for single-instance/basic protection; pair with Vercel WAF or Redis in multi-region prod.
 */
export function checkRateLimit(
  req: NextRequest,
  bucketName: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  pruneExpired(now);

  const ip = getClientIp(req);
  const key = `${bucketName}:${ip}`;
  const existing = buckets.get(key);

  let bucket: Bucket;
  if (!existing || existing.resetAt <= now) {
    bucket = { count: 1, resetAt: now + windowMs };
    buckets.set(key, bucket);
  } else {
    existing.count += 1;
    bucket = existing;
  }

  const allowed = bucket.count <= limit;
  const remaining = Math.max(0, limit - bucket.count);
  const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));

  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(limit),
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(Math.ceil(bucket.resetAt / 1000)),
  };
  if (!allowed) {
    headers["Retry-After"] = String(retryAfterSeconds);
  }

  return {
    allowed,
    limit,
    remaining,
    resetAt: bucket.resetAt,
    retryAfterSeconds,
    headers,
  };
}

/** Đã hết lượt chưa, không tính thêm lượt (dùng để chặn trước khi so khóa). */
export function isRateLimited(req: NextRequest, bucketName: string, limit: number): boolean {
  const b = buckets.get(`${bucketName}:${getClientIp(req)}`);
  return !!b && b.resetAt > Date.now() && b.count >= limit;
}
