import { eq, notInArray } from "drizzle-orm";
import { db } from "./index";
import { posts, products, reviews, orders } from "./schema";
import { NEW_POSTS, AUTHOR } from "./posts-content";
import { EXTRA_POSTS } from "./posts-extra";

/** Chạy sau khi seed: thay nội dung mẫu cũ bằng bản đã viết lại (không có số liệu chưa kiểm chứng). */
export async function applyRewrittenContent() {
  const today = new Date().toISOString().slice(0, 10);
  for (const p of NEW_POSTS) {
    await db
      .update(posts)
      .set({
        slug: p.slug, title: p.title, isPillar: p.isPillar, category: p.category, tldr: p.tldr, content: p.content,
        ...AUTHOR, coverImage: p.coverImage, faqsJson: JSON.stringify(p.faqs), itemListJson: "[]",
        internalLinksJson: JSON.stringify([...p.content.matchAll(/\]\((\/[^)]+)\)/g)].map((m) => m[1])),
        metaTitle: p.metaTitle.replace(/\s*\|\s*ASAMA Helmet\s*$/i, ""), metaDescription: p.metaDescription, updatedAt: today,
      })
      .where(eq(posts.slug, p.oldSlug));
  }
  for (const p of EXTRA_POSTS) {
    await db.insert(posts).values({
      slug: p.slug, title: p.title, isPillar: false, pillarSlug: "cam-nang-mu-bao-hiem", category: p.category, tldr: p.tldr, content: p.content,
      ...AUTHOR, coverImage: p.coverImage, faqsJson: JSON.stringify(p.faqs), itemListJson: "[]",
      internalLinksJson: JSON.stringify([...p.content.matchAll(/\]\((\/[^)]+)\)/g)].map((m) => m[1])),
      status: "published", version: 1, createdBy: "human", qualityScore: 90, qualityReportJson: "[]",
      metaTitle: p.metaTitle, metaDescription: p.metaDescription, publishedAt: today, updatedAt: today,
    }).onConflictDoNothing();
  }

  // Xóa bài mẫu cũ không nằm trong bộ nội dung đã viết lại.
  await db.delete(posts).where(notInArray(posts.slug, [...NEW_POSTS.map((p) => p.slug), ...EXTRA_POSTS.map((p) => p.slug)]));

  // Website mới: chưa có đánh giá hay đơn hàng thật, xóa dữ liệu mẫu để không hiển thị sao và đơn giả.
  await db.delete(reviews);
  await db.delete(orders);
  await db.update(products).set({ ratingValue: 0, reviewCount: 0 });
}
