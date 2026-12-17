import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db, ensureDatabaseReady } from "@/db";
import { posts } from "@/db/schema";
import { evaluatePostQuality } from "@/lib/cms-quality";
import {
  authorizeRequest,
  hasUnsafeMarkdownLinks,
  isSafeImageUrl,
  isSafeLinkUrl,
  NO_STORE_HEADERS,
  readJsonBodyWithLimit,
} from "@/lib/security";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_CMS_BODY_BYTES = 100 * 1024; // 100 KB

const createDraftSchema = z.object({
  title: z.string().trim().min(10).max(160),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug chỉ dùng chữ thường, số và dấu gạch nối"),
  category: z.string().trim().min(2).max(80).default("Kiến thức mũ bảo hiểm"),
  pillarSlug: z
    .string()
    .trim()
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .nullable()
    .optional(),
  tldr: z.string().trim().min(20).max(600),
  content: z
    .string()
    .trim()
    .min(100)
    .max(50000)
    .refine((val) => !hasUnsafeMarkdownLinks(val), {
      message: "Nội dung chứa liên kết không an toàn (chỉ cho phép đường dẫn nội bộ hoặc https://).",
    }),
  authorName: z.string().trim().min(2).max(120).default("Kỹ sư Trần Minh Đức"),
  authorJobTitle: z
    .string()
    .trim()
    .min(2)
    .max(150)
    .default("Chuyên viên tư vấn mũ bảo hiểm"),
  authorCredential: z
    .string()
    .trim()
    .min(2)
    .max(200)
    .default("Chuyên gia kiểm định mũ bảo hiểm QCVN 2:2021"),
  coverImage: z
    .string()
    .trim()
    .default("/images/helmet-a152.jpg")
    .refine(isSafeImageUrl, "URL ảnh bìa không hợp lệ hoặc không thuộc domain cho phép"),
  faqs: z
    .array(
      z.object({
        q: z.string().trim().min(3).max(300),
        a: z.string().trim().min(3).max(2000),
      })
    )
    .max(20)
    .default([]),
  itemList: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(160),
        url: z
          .string()
          .trim()
          .refine((u) => isSafeLinkUrl(u, { allowHttps: true }), "URL itemList không hợp lệ"),
      })
    )
    .max(30)
    .default([]),
  internalLinks: z
    .array(
      z
        .string()
        .trim()
        .refine((u) => isSafeLinkUrl(u, { allowHttps: false }), "Internal link phải bắt đầu bằng /")
    )
    .max(30)
    .default([]),
  metaTitle: z.string().trim().min(10).max(120),
  metaDescription: z.string().trim().min(30).max(200),
  createdBy: z.enum(["human", "ai_agent"]).default("ai_agent"),
});

const patchPostSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["draft", "pending_review", "published"]),
});

export async function GET(req: NextRequest) {
  const rl = checkRateLimit(req, "cms-get", 60, 60 * 1000);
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
  const list = await db.select().from(posts).orderBy(desc(posts.id));
  return NextResponse.json({ posts: list }, { headers: { ...NO_STORE_HEADERS, ...rl.headers } });
}

/**
 * AI Agent / Admin Draft Creation API:
 * - Requires authenticated admin session OR valid CMS/Admin API key (constant-time, fail-closed)
 * - Enforces draft / pending_review ONLY (never auto-publishes!)
 * - Runs automated quality gate (length, TL;DR, >=2 internal links, duplicate title check)
 */
export async function POST(req: NextRequest) {
  const rl = checkRateLimit(req, "cms-write", 30, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Quá nhiều yêu cầu. Vui lòng thử lại sau." },
      { status: 429, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  const auth = await authorizeRequest(req, "cms_draft");
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error || "Unauthorized. Provide valid x-cms-api-key header or admin session." },
      { status: auth.status || 401, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, MAX_CMS_BODY_BYTES);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { error: bodyResult.error },
      { status: bodyResult.status, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  try {
    await ensureDatabaseReady();

    const parsed = createDraftSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
      );
    }

    const data = parsed.data;
    const existing = await db.select({ title: posts.title, slug: posts.slug }).from(posts);
    if (existing.some((p) => p.slug === data.slug)) {
      return NextResponse.json(
        { error: `Slug '${data.slug}' đã tồn tại.` },
        { status: 409, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
      );
    }

    const quality = evaluatePostQuality({
      title: data.title,
      tldr: data.tldr,
      content: data.content,
      internalLinks: data.internalLinks,
      faqs: data.faqs,
      existingTitles: existing.map((e) => e.title),
    });

    const now = new Date().toISOString().slice(0, 10);
    // CRITICAL RULE: AI agent can ONLY create draft or pending_review — human must approve!
    const safeStatus = quality.passed ? "pending_review" : "draft";

    const [inserted] = await db
      .insert(posts)
      .values({
        slug: data.slug,
        title: data.title,
        isPillar: false,
        pillarSlug: data.pillarSlug ?? "cam-nang-mu-bao-hiem",
        category: data.category,
        tldr: data.tldr,
        content: data.content,
        authorName: data.authorName,
        authorJobTitle: data.authorJobTitle,
        authorCredential: data.authorCredential,
        coverImage: data.coverImage,
        faqsJson: JSON.stringify(data.faqs),
        itemListJson: JSON.stringify(data.itemList),
        internalLinksJson: JSON.stringify(data.internalLinks),
        status: safeStatus,
        version: 1,
        createdBy: data.createdBy,
        qualityScore: quality.score,
        qualityReportJson: JSON.stringify(quality.report),
        metaTitle: data.metaTitle,
        metaDescription: data.metaDescription,
        publishedAt: now,
        updatedAt: now,
      })
      .returning();

    return NextResponse.json(
      {
        message:
          safeStatus === "pending_review"
            ? "Bản nháp đạt chuẩn chất lượng, đã chuyển sang trạng thái chờ biên tập viên duyệt (pending_review)."
            : "Bản nháp đã lưu ở trạng thái draft do chưa đạt điểm chất lượng tối thiểu (≥ 70).",
        post: inserted,
        quality,
      },
      { status: 201, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  } catch (err) {
    console.error("CMS POST error:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }
}

/**
 * Human Editor Approval Endpoint (publish / revert to draft with version increment)
 * Requires admin session cookie or ADMIN_API_KEY (constant-time, fail-closed).
 */
export async function PATCH(req: NextRequest) {
  const rl = checkRateLimit(req, "cms-write", 30, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Quá nhiều yêu cầu. Vui lòng thử lại sau." },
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

  const bodyResult = await readJsonBodyWithLimit(req, 4096);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { error: bodyResult.error },
      { status: bodyResult.status, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }

  try {
    await ensureDatabaseReady();

    const parsed = patchPostSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload" },
        { status: 400, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
      );
    }

    const [current] = await db.select().from(posts).where(eq(posts.id, parsed.data.id));
    if (!current) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
      );
    }

    const [updated] = await db
      .update(posts)
      .set({
        status: parsed.data.status,
        version: current.version + 1,
        updatedAt: new Date().toISOString().slice(0, 10),
      })
      .where(eq(posts.id, parsed.data.id))
      .returning();

    return NextResponse.json({ post: updated }, { headers: { ...NO_STORE_HEADERS, ...rl.headers } });
  } catch (err) {
    console.error("CMS PATCH error:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: { ...NO_STORE_HEADERS, ...rl.headers } }
    );
  }
}
