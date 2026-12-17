import { NextRequest, NextResponse } from "next/server";
import { getCatalog } from "@/lib/catalog";
import { matchQuery } from "@/lib/catalog-query";
import { checkRateLimit } from "@/lib/rate-limit";

/** Dữ liệu thẻ sản phẩm công khai: gợi ý tìm kiếm (?q=) và danh sách đã lưu, đã xem (?slugs=a,b). */
export async function GET(req: NextRequest) {
  const rl = checkRateLimit(req, "catalog-get", 120, 60 * 1000);
  if (!rl.allowed) return NextResponse.json({ error: "Bạn thao tác quá nhanh, thử lại sau ít giây." }, { status: 429, headers: rl.headers });

  const { categories, products } = await getCatalog();
  const slugs = (req.nextUrl.searchParams.get("slugs") ?? "").split(",").filter(Boolean).slice(0, 60);
  if (slugs.length) {
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    return NextResponse.json({ products: slugs.flatMap((s) => bySlug.get(s) ?? []) });
  }

  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  if (!q) return NextResponse.json({ products: [], total: 0 });
  const names = Object.fromEntries(categories.map((c) => [c.slug, c.shortName]));
  const hits = products.filter((p) => matchQuery(p, q, names[p.categorySlug]));
  return NextResponse.json({ products: hits.slice(0, 6), total: hits.length });
}
