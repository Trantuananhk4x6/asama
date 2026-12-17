import { NextRequest, NextResponse } from "next/server";
import { authorizeRequest, NO_STORE_HEADERS, type AuthScope } from "@/lib/security";
import { checkRateLimit, isRateLimited } from "@/lib/rate-limit";

const MAX_BAD_KEYS = 10;

/** Kiểm quyền có giới hạn số lần sai khóa, để không dò được khóa API. Phiên đăng nhập (cookie) không bị ảnh hưởng. */
async function guard(req: NextRequest, scope: AuthScope): Promise<NextResponse | null> {
  const usesKey = ["authorization", "x-admin-api-key", "x-cms-api-key"].some((h) => req.headers.has(h));
  let status = 429;
  let error = "Sai khóa quá nhiều lần. Thử lại sau 15 phút.";
  if (!(usesKey && isRateLimited(req, "bad-key", MAX_BAD_KEYS))) {
    const auth = await authorizeRequest(req, scope);
    if (auth.ok) return null;
    if (usesKey) checkRateLimit(req, "bad-key", MAX_BAD_KEYS, 15 * 60 * 1000);
    status = auth.status || 401;
    error = auth.error || "Unauthorized";
  }
  const denied = NextResponse.json({ error }, { status });
  applySecurityHeaders(denied, req, true);
  return denied;
}

function buildCspHeader(isHttps: boolean): string {
  const isDev = process.env.NODE_ENV === "development";
  const scriptSrc = isDev
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";
  const connectSrc = isDev ? "connect-src 'self' ws: wss:" : "connect-src 'self'";

  const directives = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://ik.imagekit.io https://images.unsplash.com https://i.ytimg.com",
    "font-src 'self' data:",
    connectSrc,
    "frame-src 'self' https://www.facebook.com https://web.facebook.com https://www.youtube.com https://www.youtube-nocookie.com",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];

  if (isHttps) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

function applySecurityHeaders(res: NextResponse, req: NextRequest, isSensitiveRoute: boolean) {
  const isHttps =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";

  res.headers.set("Content-Security-Policy", buildCspHeader(isHttps));
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  res.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  res.headers.set("X-DNS-Prefetch-Control", "on");

  if (isSensitiveRoute) {
    for (const [k, v] of Object.entries(NO_STORE_HEADERS)) {
      res.headers.set(k, v);
    }
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isSensitiveRoute = pathname.startsWith("/admin") || pathname.startsWith("/api");

  // Defense-in-depth auth enforcement for private API endpoints
  const scope: AuthScope | null =
    pathname === "/api/orders" && req.method === "GET" ? "admin"
    : pathname.startsWith("/api/cms/") ? (req.method === "POST" ? "cms_draft" : "admin")
    : null;
  if (scope) {
    const denied = await guard(req, scope);
    if (denied) return denied;
  }

  const res = NextResponse.next();
  applySecurityHeaders(res, req, isSensitiveRoute);
  return res;
}

export const config = {
  matcher: [
    /*
     * Apply to all routes except Next.js static assets and image optimization internals
     * so static assets keep immutable caching while HTML/API routes get full security headers.
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
