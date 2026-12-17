import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "nbhdn_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
const DEFAULT_PLACEHOLDER_KEY = "asama-ai-cms-secret-key-change-me";

const encoder = new TextEncoder();

function toHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function fromHex(hex: string): Uint8Array | null {
  if (hex.length === 0 || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) {
    return null;
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/**
 * Constant-time string comparison using SHA-256 digests so lengths are never leaked.
 * Compatible with both Node.js and Next.js Edge Runtime.
 */
export async function constantTimeEqual(a: string, b: string): Promise<boolean> {
  if (!a || !b) return false;
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

function getTrimmedEnv(name: string): string | null {
  const val = process.env[name]?.trim();
  return val && val.length > 0 ? val : null;
}

/**
 * Fail-closed secret accessors.
 * Outside local development, refuse the known example placeholder secret.
 */
function sanitizeConfiguredSecret(value: string | null): string | null {
  if (!value) return null;
  if (process.env.NODE_ENV !== "development" && value === DEFAULT_PLACEHOLDER_KEY) {
    return null;
  }
  return value;
}

export function getCmsApiKey(): string | null {
  return sanitizeConfiguredSecret(getTrimmedEnv("CMS_API_KEY"));
}

export function getAdminApiKey(): string | null {
  // Không lùi về CMS_API_KEY: khóa cho AI viết nháp không được mở quyền quản trị
  return sanitizeConfiguredSecret(getTrimmedEnv("ADMIN_API_KEY"));
}

function getSessionSigningSecret(): string | null {
  return (
    sanitizeConfiguredSecret(getTrimmedEnv("ADMIN_SESSION_SECRET")) ||
    getAdminApiKey()
  );
}

async function hmacSha256(secret: string, message: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return new Uint8Array(sig);
}

/**
 * Creates an HMAC-SHA256 signed admin session token (never stores raw API keys).
 */
export async function createAdminSessionToken(): Promise<string | null> {
  const secret = getSessionSigningSecret();
  if (!secret) return null;

  const now = Math.floor(Date.now() / 1000);
  const exp = now + SESSION_TTL_SECONDS;
  const nonceBytes = new Uint8Array(16);
  crypto.getRandomValues(nonceBytes);
  const payload = `v1.${now}.${exp}.${toHex(nonceBytes)}`;
  const sig = await hmacSha256(secret, payload);
  return `${payload}.${toHex(sig)}`;
}

/**
 * Verifies an HMAC-SHA256 signed admin session token in constant time.
 */
export async function verifyAdminSessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  const secret = getSessionSigningSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 5) return false;
  const [version, iatStr, expStr, nonce, sigHex] = parts;
  if (version !== "v1" || !/^\d+$/.test(iatStr) || !/^\d+$/.test(expStr) || !/^[0-9a-f]{32}$/.test(nonce)) {
    return false;
  }

  const now = Math.floor(Date.now() / 1000);
  const iat = Number(iatStr);
  const exp = Number(expStr);
  if (!Number.isFinite(iat) || !Number.isFinite(exp) || exp <= now || iat > now + 60 || exp - iat > SESSION_TTL_SECONDS) {
    return false;
  }

  const providedSig = fromHex(sigHex);
  if (!providedSig || providedSig.length !== 32) return false;

  const expectedSig = await hmacSha256(secret, `${version}.${iatStr}.${expStr}.${nonce}`);
  if (expectedSig.length !== providedSig.length) return false;

  let diff = 0;
  for (let i = 0; i < expectedSig.length; i++) {
    diff |= expectedSig[i] ^ providedSig[i];
  }
  return diff === 0;
}

export function extractBearerToken(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  if (!auth) return null;
  const match = auth.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export type AuthScope = "admin" | "cms_draft";

export interface AuthResult {
  ok: boolean;
  via?: "session" | "api_key";
  status?: number;
  error?: string;
}

/**
 * Verifies admin or CMS draft authentication with fail-closed semantics and constant-time comparison.
 * - scope "admin": requires valid admin session cookie OR ADMIN_API_KEY
 * - scope "cms_draft": requires valid admin session cookie OR CMS_API_KEY OR ADMIN_API_KEY
 */
export async function authorizeRequest(req: NextRequest, scope: AuthScope): Promise<AuthResult> {
  const adminKey = getAdminApiKey();
  const cmsKey = getCmsApiKey();

  if (!adminKey && !cmsKey) {
    return {
      ok: false,
      status: 503,
      error: "Authentication secret is not configured on the server.",
    };
  }

  // 1. Check HttpOnly HMAC-signed admin session cookie
  const sessionCookie = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (sessionCookie && (await verifyAdminSessionToken(sessionCookie))) {
    // Defense-in-depth CSRF check for mutating cookie-authenticated requests
    if (req.method !== "GET" && req.method !== "HEAD" && !isSameOriginRequest(req)) {
      return {
        ok: false,
        status: 403,
        error: "Invalid request origin.",
      };
    }
    return { ok: true, via: "session" };
  }

  // 2. Check API key headers (x-admin-api-key, x-cms-api-key, Authorization: Bearer)
  const bearer = extractBearerToken(req);
  const adminHeader = req.headers.get("x-admin-api-key")?.trim() || null;
  const cmsHeader = req.headers.get("x-cms-api-key")?.trim() || null;

  if (scope === "admin") {
    const candidate = adminHeader || bearer;
    if (candidate && adminKey && (await constantTimeEqual(candidate, adminKey))) {
      return { ok: true, via: "api_key" };
    }
  } else {
    // cms_draft scope accepts CMS_API_KEY or ADMIN_API_KEY
    const candidates = [cmsHeader, adminHeader, bearer].filter((v): v is string => Boolean(v));
    for (const candidate of candidates) {
      if (cmsKey && (await constantTimeEqual(candidate, cmsKey))) {
        return { ok: true, via: "api_key" };
      }
      if (adminKey && (await constantTimeEqual(candidate, adminKey))) {
        return { ok: true, via: "api_key" };
      }
    }
  }

  return {
    ok: false,
    status: 401,
    error: "Unauthorized.",
  };
}

/**
 * Validates that a browser-originated mutating request comes from the same origin.
 */
export function isSameOriginRequest(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const secFetchSite = req.headers.get("sec-fetch-site");

  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }
  if (!origin) {
    // Same-origin fetch/form requests from modern browsers send Origin; allow non-browser/same-origin absent Origin only if Sec-Fetch-Site wasn't cross-site.
    return true;
  }

  try {
    const originUrl = new URL(origin);
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    if (!host) return false;
    return originUrl.host === host;
  } catch {
    return false;
  }
}

export function shouldUseSecureCookie(req: NextRequest): boolean {
  return (
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https" ||
    process.env.VERCEL === "1"
  );
}

export function getAdminCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export const NO_STORE_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

/**
 * Validates safe relative or https URLs (blocks javascript:, data:, vbscript:, protocol-relative //).
 */
export function isSafeLinkUrl(url: string, options?: { allowHttps?: boolean }): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (/[\x00-\x1f\x7f]/.test(trimmed)) return false;

  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.includes("\\");
  }

  if (options?.allowHttps) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  return false;
}

const ALLOWED_IMAGE_HOSTS = new Set(["ik.imagekit.io", "images.unsplash.com"]);

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (/[\x00-\x1f\x7f]/.test(trimmed)) return false;

  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.includes("..") && !trimmed.includes("\\");
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && ALLOWED_IMAGE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

/**
 * Checks Markdown content for unsafe link protocols (javascript:, data:, vbscript:, file:).
 */
export function hasUnsafeMarkdownLinks(markdown: string): boolean {
  const linkRegex = /\[[^\]]*\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(markdown)) !== null) {
    const target = match[1].trim();
    if (!isSafeLinkUrl(target, { allowHttps: true })) {
      return true;
    }
  }
  return false;
}

/**
 * Reads JSON body with a hard byte limit to mitigate memory/CPU DoS.
 */
export async function readJsonBodyWithLimit(
  req: NextRequest,
  maxBytes: number
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; error: string }> {
  const contentLength = req.headers.get("content-length");
  if (contentLength) {
    const len = Number(contentLength);
    if (Number.isFinite(len) && len > maxBytes) {
      return { ok: false, status: 413, error: "Payload vượt quá dung lượng cho phép." };
    }
  }

  try {
    // đọc theo từng khúc để dừng ngay khi vượt trần (request chunked không có content-length)
    const reader = req.body?.getReader();
    const decoder = new TextDecoder();
    let raw = "";
    let size = 0;
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return { ok: false, status: 413, error: "Payload vượt quá dung lượng cho phép." };
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    if (!raw.trim()) {
      return { ok: false, status: 400, error: "Thiếu dữ liệu JSON." };
    }
    return { ok: true, data: JSON.parse(raw) };
  } catch {
    return { ok: false, status: 400, error: "Dữ liệu JSON không hợp lệ." };
  }
}
