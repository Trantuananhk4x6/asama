import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { categories, products, posts, localPages } from "@/db/schema";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await ensureDatabaseReady();

  const [allCategories, allProducts, allPosts, allLocals] = await Promise.all([
    db.select().from(categories),
    db.select().from(products).where(eq(products.status, "published")),
    db.select().from(posts).where(eq(posts.status, "published")),
    db.select().from(localPages),
  ]);

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_CONFIG.url}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_CONFIG.url}/mu-bao-hiem`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_CONFIG.url}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_CONFIG.url}/khu-vuc`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_CONFIG.url}/lien-he`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_CONFIG.url}/gioi-thieu`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = allCategories.map((c) => ({
    url: `${SITE_CONFIG.url}/mu-bao-hiem/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = allProducts.map((p) => ({
    url: `${SITE_CONFIG.url}/mu-bao-hiem/${p.categorySlug}/${p.slug}`,
    lastModified: new Date(p.updatedAt || now),
    changeFrequency: "daily",
    priority: 0.95,
  }));

  const postRoutes: MetadataRoute.Sitemap = allPosts.map((post) => ({
    url: `${SITE_CONFIG.url}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt || now),
    changeFrequency: "weekly",
    priority: post.isPillar ? 0.9 : 0.8,
  }));

  const localRoutes: MetadataRoute.Sitemap = allLocals.map((loc) => ({
    url: `${SITE_CONFIG.url}/khu-vuc/${loc.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...postRoutes, ...localRoutes];
}
