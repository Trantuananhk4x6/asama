import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db, ensureDatabaseReady } from "@/db";
import { orders, products } from "@/db/schema";
import {
  authorizeRequest,
  isSafeLinkUrl,
  NO_STORE_HEADERS,
  readJsonBodyWithLimit,
} from "@/lib/security";
import { checkRateLimit } from "@/lib/rate-limit";
import { forwardLeadToSupplier } from "@/lib/lead-forward";

export const dynamic = "force-dynamic";

const MAX_ORDER_BODY_BYTES = 16 * 1024; // 16 KB

function stripControlChars(value: string): string {
  return value.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "").trim();
}

const vnPhoneSchema = z
  .string()
  .transform(stripControlChars)
  .refine((val) => {
    const digits = val.replace(/[\s.-]/g, "");
    return /^(\+?84|0)[0-9]{8,10}$/.test(digits);
  }, "Số điện thoại Việt Nam không hợp lệ");

const orderItemSchema = z.object({
  sku: z.string().transform(stripControlChars).pipe(z.string().min(1).max(64)),
  name: z.string().transform(stripControlChars).pipe(z.string().min(1).max(160)),
  variant: z.string().transform(stripControlChars).pipe(z.string().max(100)).optional(),
  qty: z.number().int().min(1).max(10000),
  price: z.number().int().min(0).max(50_000_000),
});

const safeUtmString = z
  .string()
  .transform(stripControlChars)
  .pipe(z.string().max(120))
  .nullable()
  .optional();

const orderSchema = z
  .object({
    orderType: z.enum(["retail", "b2b_quote"]).default("retail"),
    customerName: z.string().transform(stripControlChars).pipe(z.string().min(2).max(100)),
    phone: vnPhoneSchema,
    email: z
      .string()
      .transform(stripControlChars)
      .pipe(z.string().max(120).email().or(z.literal("")))
      .optional(),
    address: z.string().transform(stripControlChars).pipe(z.string().max(300)).optional(),
    items: z.array(orderItemSchema).max(30),
    totalAmount: z.number().int().min(0).max(5_000_000_000).optional(),
    note: z.string().transform(stripControlChars).pipe(z.string().max(500)).optional(),
    utm: z
      .object({
        utm_source: safeUtmString,
        utm_medium: safeUtmString,
        utm_campaign: safeUtmString,
        utm_content: safeUtmString,
        referrer: z
          .string()
          .transform(stripControlChars)
          .pipe(z.string().max(300))
          .nullable()
          .optional()
          .transform((val) => {
            if (!val) return null;
            return isSafeLinkUrl(val, { allowHttps: true }) ? val : null;
          }),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.orderType === "retail" && data.items.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["items"],
        message: "Đơn hàng bán lẻ cần ít nhất 1 sản phẩm.",
      });
    }
  });

export async function GET(req: NextRequest) {
  const rl = checkRateLimit(req, "orders-get", 60, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  const auth = await authorizeRequest(req, "admin");
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error || "Unauthorized" },
      { status: auth.status || 401, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  await ensureDatabaseReady();
  const list = await db.select().from(orders).orderBy(desc(orders.id)).limit(50);
  return NextResponse.json({ orders: list }, { headers: { ...NO_STORE_HEADERS, ...rl.headers } });
}

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(req, "orders-post", 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Bạn gửi quá nhiều yêu cầu đặt hàng. Vui lòng thử lại sau ít phút hoặc gọi hotline." },
      { status: 429, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, MAX_ORDER_BODY_BYTES);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { error: bodyResult.error },
      { status: bodyResult.status, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  try {
    await ensureDatabaseReady();

    const parsed = orderSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Thông tin đặt hàng chưa hợp lệ", details: parsed.error.flatten() },
        { status: 400, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
      );
    }

    const d = parsed.data;
    let verifiedItems = d.items;
    let computedTotal = 0;

    {
      // Server-side catalog lookup to prevent client-side price tampering
      const catalog = await db
        .select({
          sku: products.sku,
          name: products.name,
          price: products.price,
          variantsJson: products.variantsJson,
        })
        .from(products)
        .where(eq(products.status, "published"));

      const skuMap = new Map<string, { name: string; price: number }>();
      for (const p of catalog) {
        skuMap.set(p.sku, { name: p.name, price: p.price });
        try {
          const variants = JSON.parse(p.variantsJson || "[]") as Array<{
            sku?: string;
            priceDelta?: number;
          }>;
          for (const v of variants) {
            if (v && typeof v.sku === "string" && v.sku.trim()) {
              const delta = typeof v.priceDelta === "number" && Number.isFinite(v.priceDelta) ? v.priceDelta : 0;
              skuMap.set(v.sku, { name: p.name, price: Math.max(0, p.price + delta) });
            }
          }
        } catch {
          // Ignore malformed variant JSON in legacy rows
        }
      }

      verifiedItems = [];
      for (const item of d.items) {
        const matched = skuMap.get(item.sku);
        if (!matched && d.orderType === "retail") {
          return NextResponse.json(
            { error: `Mã sản phẩm (SKU) không tồn tại: ${item.sku}` },
            { status: 400, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
          );
        }
        verifiedItems.push({
          sku: item.sku,
          name: matched?.name ?? item.name,
          variant: item.variant,
          qty: item.qty,
          // giá luôn lấy từ máy chủ; mã lạ trong yêu cầu báo giá ghi 0
          price: matched?.price ?? 0,
        });
        computedTotal += (matched?.price ?? 0) * item.qty;
      }
    }

    const [created] = await db
      .insert(orders)
      .values({
        orderType: d.orderType,
        customerName: d.customerName,
        phone: d.phone,
        email: d.email || null,
        address: d.address || null,
        itemsJson: JSON.stringify(verifiedItems),
        totalAmount: computedTotal,
        note: d.note || null,
        utmSource: d.utm?.utm_source || "direct",
        utmMedium: d.utm?.utm_medium || "none",
        utmCampaign: d.utm?.utm_campaign || null,
        utmContent: d.utm?.utm_content || null,
        referrer: d.utm?.referrer || null,
        status: "new",
        createdAt: new Date().toISOString(),
      })
      .returning();

    await forwardLeadToSupplier({
      id: created.id,
      type: created.orderType,
      name: created.customerName,
      phone: created.phone,
      email: created.email,
      address: created.address,
      note: created.note,
      items: verifiedItems,
      total: created.totalAmount,
      source: created.utmSource,
      campaign: created.utmCampaign,
      createdAt: created.createdAt,
    });

    return NextResponse.json(
      {
        order: {
          id: created.id,
          orderType: created.orderType,
          totalAmount: created.totalAmount,
          status: created.status,
          createdAt: created.createdAt,
        },
        message: "Đặt hàng thành công!",
      },
      { status: 201, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  } catch (err) {
    console.error("Orders POST error:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      { error: "Không thể lưu đơn hàng" },
      { status: 500, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }
}
