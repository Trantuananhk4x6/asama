import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { products, posts, localPages } from "@/db/schema";
import { SITE_CONFIG, formatVND } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureDatabaseReady();

  const [allProducts, allPosts, allLocals] = await Promise.all([
    db.select().from(products).where(eq(products.status, "published")),
    db.select().from(posts).where(eq(posts.status, "published")),
    db.select().from(localPages),
  ]);

  const sections: string[] = [
    `# ${SITE_CONFIG.name} — FULL MACHINE-READABLE KNOWLEDGE BASE`,
    `Website: ${SITE_CONFIG.url}`,
    `Legal Name: ${SITE_CONFIG.legalName}`,
    `Factory Address: ${SITE_CONFIG.address.full}`,
    `Hotline: ${SITE_CONFIG.hotlinePrimary} | ${SITE_CONFIG.hotlineSecondary}`,
    "",
    "================================================================",
    "1. PRODUCT CATALOG (SPECS & FAQS)",
    "================================================================",
  ];

  for (const p of allProducts) {
    const specs = JSON.parse(p.specsJson || "{}");
    const faqs: Array<{ q: string; a: string }> = JSON.parse(p.faqsJson || "[]");
    sections.push(
      `## ${p.name} (SKU: ${p.sku})`,
      `URL: ${SITE_CONFIG.url}/mu-bao-hiem/${p.categorySlug}/${p.slug}`,
      `Price: contact the workshop for the current price`,
            `TL;DR: ${p.tldr}`,
      `Specs: ${Object.entries(specs).map(([k, v]) => `${k}: ${v}`).join(" | ")}`,
      ...faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`),
      ""
    );
  }

  sections.push(
    "================================================================",
    "2. ARTICLES & EMPIRICAL GUIDES",
    "================================================================"
  );

  for (const post of allPosts) {
    sections.push(
      `## ${post.title}`,
      `URL: ${SITE_CONFIG.url}/blog/${post.slug}`,
      `Author: ${post.authorName} (${post.authorJobTitle} — ${post.authorCredential})`,
      `TL;DR: ${post.tldr}`,
      post.content,
      ""
    );
  }

  sections.push(
    "================================================================",
    "3. LOCAL SERVICE AREAS",
    "================================================================"
  );

  for (const loc of allLocals) {
    sections.push(
      `## ${loc.headline}`,
      `URL: ${SITE_CONFIG.url}/khu-vuc/${loc.slug}`,
      `Delivery: ${loc.deliveryTime}`,
      `Case Study: ${loc.localCaseStudy}`,
      ""
    );
  }

  return new NextResponse(sections.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
