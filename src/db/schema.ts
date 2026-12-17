import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  description: text("description").notNull(),
  tldr: text("tldr").notNull(),
  image: text("image").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  sku: text("sku").notNull().unique(),
  name: text("name").notNull(),
  categorySlug: text("category_slug").notNull(),
  brand: text("brand").notNull().default("ASAMA Helmet"),
  price: integer("price").notNull(),
  compareAtPrice: integer("compare_at_price"),
  b2bPrice: integer("b2b_price").notNull(),
  b2bMinQty: integer("b2b_min_qty").notNull().default(50),
  stock: integer("stock").notNull().default(100),
  availability: text("availability").notNull().default("InStock"),
  ratingValue: real("rating_value").notNull().default(4.9),
  reviewCount: integer("review_count").notNull().default(0),
  tldr: text("tldr").notNull(),
  description: text("description").notNull(),
  imagesJson: text("images_json").notNull(),
  variantsJson: text("variants_json").notNull(),
  specsJson: text("specs_json").notNull(),
  faqsJson: text("faqs_json").notNull(),
  comparisonJson: text("comparison_json").notNull(),
  status: text("status").notNull().default("published"), // draft | pending_review | published
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  metaTitle: text("meta_title").notNull(),
  metaDescription: text("meta_description").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const posts = sqliteTable("posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  isPillar: integer("is_pillar", { mode: "boolean" }).notNull().default(false),
  pillarSlug: text("pillar_slug"),
  category: text("category").notNull(),
  tldr: text("tldr").notNull(),
  content: text("content").notNull(),
  authorName: text("author_name").notNull(),
  authorJobTitle: text("author_job_title").notNull(),
  authorCredential: text("author_credential").notNull(),
  coverImage: text("cover_image").notNull(),
  faqsJson: text("faqs_json").notNull(),
  itemListJson: text("item_list_json").notNull(),
  internalLinksJson: text("internal_links_json").notNull(),
  status: text("status").notNull().default("published"), // draft | pending_review | published
  version: integer("version").notNull().default(1),
  createdBy: text("created_by").notNull().default("human"), // human | ai_agent
  qualityScore: integer("quality_score").notNull().default(100),
  qualityReportJson: text("quality_report_json").notNull().default("[]"),
  metaTitle: text("meta_title").notNull(),
  metaDescription: text("meta_description").notNull(),
  publishedAt: text("published_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const localPages = sqliteTable("local_pages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  districtName: text("district_name").notNull(),
  city: text("city").notNull(),
  headline: text("headline").notNull(),
  address: text("address").notNull(),
  deliveryTime: text("delivery_time").notNull(),
  serviceAreas: text("service_areas").notNull(),
  localCaseStudy: text("local_case_study").notNull(),
  tldr: text("tldr").notNull(),
  content: text("content").notNull(),
  faqsJson: text("faqs_json").notNull(),
  metaTitle: text("meta_title").notNull(),
  metaDescription: text("meta_description").notNull(),
});

export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productSlug: text("product_slug").notNull(),
  authorName: text("author_name").notNull(),
  rating: integer("rating").notNull(),
  title: text("title").notNull(),
  comment: text("comment").notNull(),
  verifiedPurchase: integer("verified_purchase", { mode: "boolean" }).notNull().default(true),
  helmetSize: text("helmet_size").notNull().default("L (57-58cm)"),
  createdAt: text("created_at").notNull(),
});

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderType: text("order_type").notNull().default("retail"), // retail | b2b_quote
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  address: text("address"),
  itemsJson: text("items_json").notNull(),
  totalAmount: integer("total_amount").notNull().default(0),
  note: text("note"),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  utmContent: text("utm_content"),
  referrer: text("referrer"),
  status: text("status").notNull().default("new"),
  createdAt: text("created_at").notNull(),
});

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type LocalPage = typeof localPages.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Order = typeof orders.$inferSelect;
