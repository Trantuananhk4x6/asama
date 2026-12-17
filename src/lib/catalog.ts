import { unstable_cache } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { categories, products } from "@/db/schema";
import { slimProduct } from "@/lib/slim-product";

/** Toàn bộ danh mục đã rút gọn, nhớ đệm 5 phút: lọc và phân trang không phải gọi CSDL mỗi lượt xem. */
export const getCatalog = unstable_cache(
  async () => {
    await ensureDatabaseReady();
    const [cats, rows] = await Promise.all([
      db.select().from(categories).orderBy(asc(categories.sortOrder)),
      db.select().from(products).where(eq(products.status, "published")).orderBy(asc(products.id)),
    ]);
    // Mặc định xếp theo thứ tự danh mục: mũ trước, kính và phụ kiện sau
    const order = new Map(cats.map((c, i) => [c.slug, i]));
    const at = (slug: string) => order.get(slug) ?? cats.length;
    rows.sort((a, b) => at(a.categorySlug) - at(b.categorySlug) || a.id - b.id);
    return { categories: cats, products: rows.map(slimProduct) };
  },
  ["catalog-v2"],
  { revalidate: 300, tags: ["catalog"] },
);
