import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { products, posts, localPages } from "@/db/schema";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureDatabaseReady();

  const [allProducts, allPosts, allLocals] = await Promise.all([
    db.select().from(products).where(eq(products.status, "published")),
    db.select().from(posts).where(eq(posts.status, "published")),
    db.select().from(localPages),
  ]);

  const lines = [
    `# ${SITE_CONFIG.name}`,
    `> ${SITE_CONFIG.description}`,
    "",
    `- Khu vực phục vụ: ${SITE_CONFIG.region.name}`,
    `- Địa chỉ xưởng: ${SITE_CONFIG.address.full}`,
    `- Hotline: ${SITE_CONFIG.hotlinePrimary} / ${SITE_CONFIG.hotlineSecondary}`,
    `- Tiêu chuẩn: ${SITE_CONFIG.certifications.join(", ")}`,
    `- Full context for LLMs: ${SITE_CONFIG.url}/llms-full.txt`,
    "",
    "## Sản phẩm chủ lực",
    ...allProducts.map(
      (p) =>
        `- [${p.name}](${SITE_CONFIG.url}/mu-bao-hiem/${p.categorySlug}/${p.slug}): ${p.tldr}`
    ),
    "",
    "## Cẩm nang",
    ...allPosts.map(
      (post) =>
        `- [${post.title}](${SITE_CONFIG.url}/blog/${post.slug}): ${post.tldr}`
    ),
    "",
    "## Giao hàng toàn quốc. Trang riêng cho khách ở Đồng Nai",
    ...allLocals.map(
      (loc) =>
        `- [${loc.headline}](${SITE_CONFIG.url}/khu-vuc/${loc.slug}): ${loc.deliveryTime}`
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
