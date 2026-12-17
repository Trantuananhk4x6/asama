import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_SESSION_COOKIE,
  constantTimeEqual,
  createAdminSessionToken,
  getAdminApiKey,
  getAdminCookieOptions,
  isSameOriginRequest,
  NO_STORE_HEADERS,
  readJsonBodyWithLimit,
  shouldUseSecureCookie,
  verifyAdminSessionToken,
} from "@/lib/security";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  key: z.string().min(1).max(256),
});

export async function GET(req: NextRequest) {
  const token = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const authenticated = await verifyAdminSessionToken(token);
  return NextResponse.json({ authenticated }, { headers: NO_STORE_HEADERS });
}

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(req, "admin-auth", 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Quá nhiều lần đăng nhập thất bại. Vui lòng thử lại sau." },
      { status: 429, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  const expectedKey = getAdminApiKey();
  if (!expectedKey) {
    return NextResponse.json(
      { error: "Máy chủ chưa cấu hình khóa quản trị (ADMIN_API_KEY / CMS_API_KEY)." },
      { status: 503, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 4096);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { error: bodyResult.error },
      { status: bodyResult.status, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  const parsed = loginSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Vui lòng nhập khóa quản trị hợp lệ." },
      { status: 400, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  const valid = await constantTimeEqual(parsed.data.key.trim(), expectedKey);
  if (!valid) {
    return NextResponse.json(
      { error: "Khóa quản trị không chính xác." },
      { status: 401, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  const sessionToken = await createAdminSessionToken();
  if (!sessionToken) {
    return NextResponse.json(
      { error: "Không thể khởi tạo phiên đăng nhập." },
      { status: 503, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  const res = NextResponse.json(
    { ok: true },
    { status: 200, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
  );
  res.cookies.set(
    ADMIN_SESSION_COOKIE,
    sessionToken,
    getAdminCookieOptions(shouldUseSecureCookie(req))
  );
  return res;
}

export async function DELETE(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const res = NextResponse.json({ ok: true }, { status: 200, headers: NO_STORE_HEADERS });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    ...getAdminCookieOptions(shouldUseSecureCookie(req)),
    maxAge: 0,
  });
  return res;
}
