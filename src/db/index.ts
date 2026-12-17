import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const rawUrl = (process.env.TURSO_DATABASE_URL || "file:local.db").trim();
if (!/^(libsql|https|http):\/\/|^file:/i.test(rawUrl)) {
  throw new Error("Invalid TURSO_DATABASE_URL protocol.");
}
const url = rawUrl;
const authToken = process.env.TURSO_AUTH_TOKEN;

export const libsqlClient = createClient({
  url,
  authToken: authToken || undefined,
});

export const db = drizzle(libsqlClient, { schema });

let initPromise: Promise<void> | null = null;

/**
 * Ensures tables exist in Turso/SQLite (idempotent) and seeds initial Asama Helmet catalog if empty.
 * This guarantees zero-friction local dev and instant Vercel cold-start readiness.
 */
export async function ensureDatabaseReady(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await libsqlClient.executeMultiple(`
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          slug TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          short_name TEXT NOT NULL,
          description TEXT NOT NULL,
          tldr TEXT NOT NULL,
          image TEXT NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          slug TEXT NOT NULL UNIQUE,
          sku TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          category_slug TEXT NOT NULL,
          brand TEXT NOT NULL DEFAULT 'ASAMA Helmet',
          price INTEGER NOT NULL,
          compare_at_price INTEGER,
          b2b_price INTEGER NOT NULL,
          b2b_min_qty INTEGER NOT NULL DEFAULT 50,
          stock INTEGER NOT NULL DEFAULT 100,
          availability TEXT NOT NULL DEFAULT 'InStock',
          rating_value REAL NOT NULL DEFAULT 4.9,
          review_count INTEGER NOT NULL DEFAULT 0,
          tldr TEXT NOT NULL,
          description TEXT NOT NULL,
          images_json TEXT NOT NULL,
          variants_json TEXT NOT NULL,
          specs_json TEXT NOT NULL,
          faqs_json TEXT NOT NULL,
          comparison_json TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'published',
          featured INTEGER NOT NULL DEFAULT 0,
          meta_title TEXT NOT NULL,
          meta_description TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS posts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          slug TEXT NOT NULL UNIQUE,
          title TEXT NOT NULL,
          is_pillar INTEGER NOT NULL DEFAULT 0,
          pillar_slug TEXT,
          category TEXT NOT NULL,
          tldr TEXT NOT NULL,
          content TEXT NOT NULL,
          author_name TEXT NOT NULL,
          author_job_title TEXT NOT NULL,
          author_credential TEXT NOT NULL,
          cover_image TEXT NOT NULL,
          faqs_json TEXT NOT NULL,
          item_list_json TEXT NOT NULL,
          internal_links_json TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'published',
          version INTEGER NOT NULL DEFAULT 1,
          created_by TEXT NOT NULL DEFAULT 'human',
          quality_score INTEGER NOT NULL DEFAULT 100,
          quality_report_json TEXT NOT NULL DEFAULT '[]',
          meta_title TEXT NOT NULL,
          meta_description TEXT NOT NULL,
          published_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS local_pages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          slug TEXT NOT NULL UNIQUE,
          district_name TEXT NOT NULL,
          city TEXT NOT NULL,
          headline TEXT NOT NULL,
          address TEXT NOT NULL,
          delivery_time TEXT NOT NULL,
          service_areas TEXT NOT NULL,
          local_case_study TEXT NOT NULL,
          tldr TEXT NOT NULL,
          content TEXT NOT NULL,
          faqs_json TEXT NOT NULL,
          meta_title TEXT NOT NULL,
          meta_description TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS reviews (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_slug TEXT NOT NULL,
          author_name TEXT NOT NULL,
          rating INTEGER NOT NULL,
          title TEXT NOT NULL,
          comment TEXT NOT NULL,
          verified_purchase INTEGER NOT NULL DEFAULT 1,
          helmet_size TEXT NOT NULL DEFAULT 'L (57-58cm)',
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_type TEXT NOT NULL DEFAULT 'retail',
          customer_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT,
          address TEXT,
          items_json TEXT NOT NULL,
          total_amount INTEGER NOT NULL DEFAULT 0,
          note TEXT,
          utm_source TEXT,
          utm_medium TEXT,
          utm_campaign TEXT,
          utm_content TEXT,
          referrer TEXT,
          status TEXT NOT NULL DEFAULT 'new',
          created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_products_category_status ON products (category_slug, status);
        CREATE INDEX IF NOT EXISTS idx_posts_status ON posts (status);
        CREATE INDEX IF NOT EXISTS idx_reviews_product_slug ON reviews (product_slug);
        CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at);
      `);

      const existing = await db.select().from(schema.categories).limit(1);
      if (existing.length === 0) {
        const { seedDatabase } = await import("./seed-data");
        await seedDatabase();
      }
    })().catch((err) => {
      // Allow subsequent requests to retry initialization if a transient DB error occurs
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
