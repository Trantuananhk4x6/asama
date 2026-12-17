import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { and, eq, ne, desc } from "drizzle-orm";
import { Calendar, ChevronDown, Clock, ArrowLeft, ArrowUpRight, Phone, ListOrdered } from "lucide-react";
import { db, ensureDatabaseReady } from "@/db";
import { posts, products } from "@/db/schema";
import { buildTripleStackArticleSchema, type FaqItem } from "@/lib/schema-jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { SITE_CONFIG, formatVND } from "@/lib/site-config";

export const revalidate = 300; // ISR: tránh gọi Turso ở mỗi lượt xem
export async function generateStaticParams() { return []; } // bật ISR theo yêu cầu

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await ensureDatabaseReady();
  const { slug } = await params;
  const [post] = await db.select().from(posts).where(and(eq(posts.slug, slug), eq(posts.status, "published")));
  if (!post) return { title: "Bài viết không tồn tại" };
  return {
    title: post.metaTitle.replace(/\s*\|\s*ASAMA Helmet\s*$/i, ""),
    openGraph: { type: "article", title: post.metaTitle.replace(/\s*\|\s*ASAMA Helmet\s*$/i, ""), description: post.metaDescription, url: `/blog/${slug}`, images: [post.coverImage] },
    description: post.metaDescription,
    alternates: { canonical: `/blog/${slug}` },
  };
}

/**
 * Lightweight, safe Markdown-to-JSX renderer for structured headings, lists, bold, and internal links.
 */
function renderInline(text: string) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <Link
          key={idx}
          href={/^(\/(?!\/)|https:\/\/)/.test(linkMatch[2].trim()) ? linkMatch[2].trim() : "#"}
          className="font-semibold text-signal underline decoration-signal/30 decoration-2 underline-offset-4 transition-colors hover:decoration-signal"
        >
          {linkMatch[1]}
        </Link>
      );
    }
    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (boldMatch) {
      return (
        <strong key={idx} className="font-bold text-ink">
          {boldMatch[1]}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

const slugify = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

type Block =
  | { t: "h2"; text: string; id: string }
  | { t: "h3"; text: string; id: string }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "p"; text: string };

function parse(content: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ t: "p", text: para.join(" ") });
    para = [];
  };
  for (const raw of content.split("\n")) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith("### ")) { flush(); out.push({ t: "h3", text: line.slice(4), id: slugify(line.slice(4)) }); continue; }
    if (line.startsWith("## ")) { flush(); out.push({ t: "h2", text: line.slice(3), id: slugify(line.slice(3)) }); continue; }
    const ul = line.match(/^[-*]\s+(.*)$/);
    const ol = line.match(/^\d+\.\s+(.*)$/);
    if (ul || ol) {
      flush();
      const kind = ul ? "ul" : "ol";
      const last = out[out.length - 1];
      if (last && last.t === kind) last.items.push((ul ?? ol)![1]);
      else out.push({ t: kind, items: [(ul ?? ol)![1]] });
      continue;
    }
    para.push(line);
  }
  flush();
  return out;
}

function InlineCta({ tel }: { tel: string }) {
  return (
    <aside className="my-10 flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-paper-deep/60 p-5 text-ink sm:flex-row sm:items-center sm:justify-between">
      <p className="font-display text-lg font-semibold leading-snug">Chưa chắc chọn kiểu mũ hay size nào? Hỏi xưởng, có người trả lời trực tiếp.</p>
      <span className="flex shrink-0 flex-wrap gap-2">
        <a href="https://zalo.me/0782088333" target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-[14px] font-bold text-paper transition-colors hover:bg-signal">Nhắn Zalo</a>
        <a href={tel} className="inline-flex h-11 items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 text-[14px] font-bold transition-colors hover:border-ink"><Phone className="h-4 w-4" /> Gọi xưởng</a>
      </span>
    </aside>
  );
}

function EndCta({ tel }: { tel: string }) {
  return (
    <section style={{ background: "radial-gradient(circle at 85% 20%, #e2474a 0%, #bf1f26 60%)" }} className="mt-14 overflow-hidden rounded-2xl p-7 text-paper sm:p-9" aria-label="Liên hệ xưởng">
      <h2 className="font-display text-[clamp(1.5rem,2.6vw,2.2rem)] font-semibold leading-tight">Đã biết mình cần mũ nào? Đặt ngay hoặc nhờ xưởng tư vấn.</h2>
      <p className="mt-3 max-w-xl text-[16px] text-white">Mua lẻ, hoặc nhận in theo yêu cầu cho doanh nghiệp, trường học, đội nhóm. Gửi mẫu và số lượng, xưởng báo giá và thời gian sản xuất cụ thể.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/mu-bao-hiem" className="inline-flex h-12 items-center gap-2 rounded-full bg-paper px-6 text-[15px] font-bold text-[#a51b21] transition-colors hover:bg-white">Xem sản phẩm <ArrowUpRight className="h-4 w-4" /></Link>
        <Link href="/#in-theo-yeu-cau" className="inline-flex h-12 items-center rounded-full border border-paper/70 px-6 text-[15px] font-bold transition-colors hover:border-paper hover:bg-paper/10">Đặt in theo yêu cầu</Link>
        <a href={tel} className="inline-flex h-12 items-center gap-2 rounded-full border border-paper/70 px-6 text-[15px] font-bold transition-colors hover:border-paper hover:bg-paper/10"><Phone className="h-4 w-4" /> {SITE_CONFIG.hotlinePrimary}</a>
      </div>
    </section>
  );
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureDatabaseReady();
  const { slug } = await params;

  const [post] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.status, "published")));

  if (!post) notFound();

  const related = await db
    .select()
    .from(posts)
    .where(and(eq(posts.status, "published"), ne(posts.slug, slug)))
    .orderBy(desc(posts.id))
    .limit(3);

  const picks = await db.select().from(products).where(eq(products.status, "published")).orderBy(desc(products.id)).limit(4);
  const faqs: FaqItem[] = JSON.parse(post.faqsJson || "[]");
  const tripleStackSchema = buildTripleStackArticleSchema(post);
  const blocks = parse(post.content);
  const toc = blocks.filter((b): b is Extract<Block, { t: "h2" }> => b.t === "h2");
  const minutes = Math.max(1, Math.round(post.content.split(/\s+/).length / 200));
  let h2Seen = 0;
  const tel = `tel:${SITE_CONFIG.hotlinePrimary.replace(/\./g, "")}`;

  return (
    <>
      <JsonLd data={tripleStackSchema} />

      <header className="relative overflow-hidden border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-4 pb-10 pt-8 sm:px-8 lg:pb-14">
          <Breadcrumbs
            items={[
              { name: "Trang chủ", url: "/" },
              { name: "Cẩm nang", url: "/blog" },
              { name: post.title, url: `/blog/${post.slug}` },
            ]}
          />
          <span className="mt-8 inline-block rounded-full bg-red-50 px-3.5 py-1 text-[13px] font-semibold text-red-700">
            {post.isPillar ? "Bài nổi bật" : post.category}
          </span>
          <h1 className="font-display mt-4 max-w-4xl text-[clamp(1.9rem,4.2vw,3.4rem)] font-bold leading-[1.15] text-balance">
            {post.title}
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] text-zinc-600">
            <span className="flex items-center gap-3">
              <span className="font-display grid h-10 w-10 place-items-center rounded-full bg-ink text-sm font-semibold text-paper">
                {post.authorName.includes("ASAMA") ? "A" : post.authorName[0]}
              </span>
              <span className="leading-tight">
                <span className="block font-bold text-ink">{post.authorName}</span>
                <span className="block text-[13px]">{post.authorJobTitle}</span>
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" /> Cập nhật {post.updatedAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {minutes} phút đọc
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14 lg:py-14">
        <article className="min-w-0">
          <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
            <Image src={post.coverImage} alt={post.title} fill priority sizes="(max-width:1024px) 92vw, 800px" className="object-cover" />
          </div>

          <aside data-speakable className="mb-10 rounded-2xl border border-zinc-200 bg-paper-deep/60 p-6">
            <p className="font-display mb-2 text-lg font-semibold">Tóm tắt nhanh</p>
            <p className="text-[16px] leading-relaxed text-ink/90">{post.tldr}</p>
          </aside>

          {toc.length > 1 && (
            <details className="group mb-10 rounded-2xl border border-zinc-200 bg-white p-5 lg:hidden">
              <summary className="font-display flex cursor-pointer list-none items-center justify-between text-lg font-semibold">
                <span className="inline-flex items-center gap-2"><ListOrdered className="h-5 w-5 text-signal" /> Nội dung bài viết</span>
                <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" />
              </summary>
              <ol className="mt-4 space-y-2 text-[15px]">
                {toc.map((h) => (
                  <li key={h.id}><a href={`#${h.id}`} className="text-zinc-700 hover:text-signal">{h.text}</a></li>
                ))}
              </ol>
            </details>
          )}

          <div className="text-[17px] leading-[1.8] text-zinc-700">
            {blocks.map((b, idx) => {
              if (b.t === "h2" && h2Seen++ === 2)
                return (
                  <div key={`cta-${idx}`}>
                    <InlineCta tel={tel} />
                    <h2 id={b.id} className="font-display mt-12 scroll-mt-28 border-t border-zinc-200 pt-6 text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-tight text-ink">{b.text}</h2>
                  </div>
                );
              if (b.t === "h2")
                return (
                  <h2 key={idx} id={b.id} className="font-display mt-12 scroll-mt-28 border-t border-zinc-200 pt-6 text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-tight text-ink first:mt-0">
                    {b.text}
                  </h2>
                );
              if (b.t === "h3")
                return (
                  <h3 key={idx} id={b.id} className="font-display mt-8 scroll-mt-28 text-xl font-semibold text-ink">
                    {b.text}
                  </h3>
                );
              if (b.t === "ul")
                return (
                  <ul key={idx} className="my-5 space-y-3">
                    {b.items.map((it, i) => (
                      <li key={i} className="flex gap-3">
                        <span aria-hidden className="mt-[0.7em] h-0 w-0 shrink-0 border-x-[6px] border-b-[10px] border-x-transparent border-b-signal" />
                        <span>{renderInline(it)}</span>
                      </li>
                    ))}
                  </ul>
                );
              if (b.t === "ol")
                return (
                  <ol key={idx} className="my-5 space-y-3">
                    {b.items.map((it, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="font-display mt-[0.15em] grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-paper">{i + 1}</span>
                        <span>{renderInline(it)}</span>
                      </li>
                    ))}
                  </ol>
                );
              return <p key={idx} className="my-5">{renderInline((b as { text: string }).text)}</p>;
            })}
          </div>

          <EndCta tel={tel} />

          {picks.length > 0 && (
            <section className="mt-14" aria-labelledby="sp-h">
              <h2 id="sp-h" className="font-display mb-5 text-[clamp(1.5rem,2.4vw,2rem)] font-semibold">Mũ đang có tại xưởng</h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {picks.map((p) => {
                  const img: string[] = JSON.parse(p.imagesJson || "[]");
                  return (
                    <Link key={p.id} href={`/mu-bao-hiem/${p.categorySlug}/${p.slug}`} className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-zinc-400">
                      <div className="relative aspect-square bg-white">
                        {img[0] && <Image src={img[0]} alt={p.name} fill sizes="(max-width:768px) 45vw, 220px" className="object-contain p-3" />}
                      </div>
                      <div className="p-3">
                        <p className="line-clamp-2 text-[14px] font-bold leading-snug">{p.name}</p>
                        <p className={`mt-1 text-[14px] ${p.price > 0 ? "font-bold" : "font-medium text-zinc-600"}`}>{p.price > 0 ? formatVND(p.price) : "Giá theo số lượng"}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <Link href="/mu-bao-hiem" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-bold text-red-700">Xem tất cả mũ <ArrowUpRight className="h-4 w-4" /></Link>
            </section>
          )}

          {faqs.length > 0 && (
            <section className="mt-14" aria-labelledby="faq-h">
              <h2 id="faq-h" className="font-display mb-5 text-[clamp(1.5rem,2.4vw,2rem)] font-semibold">Câu hỏi thường gặp</h2>
              <div className="space-y-3">
                {faqs.map((f) => (
                  <details key={f.q} className="group rounded-2xl border border-zinc-200 bg-white p-5 open:bg-paper">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[16px] font-bold">
                      {f.q}
                      <ChevronDown className="mt-0.5 h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-3 text-[15px] leading-relaxed text-zinc-700">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          <div className="mt-12 rounded-2xl border border-zinc-200 bg-paper-deep p-6">
            <p className="text-[14px] font-semibold text-zinc-600">Người viết</p>
            <p className="font-display mt-1 text-xl font-semibold">{post.authorName}</p>
            <p className="text-[14px] text-zinc-600">{post.authorJobTitle}</p>
            {post.authorCredential && <p className="mt-1 text-[13px] text-zinc-500">{post.authorCredential}</p>}
          </div>
        </article>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          {toc.length > 1 && (
            <nav aria-label="Mục lục" className="hidden rounded-2xl border border-zinc-200 bg-white p-5 lg:block">
              <p className="font-display mb-3 flex items-center gap-2 text-lg font-semibold"><ListOrdered className="h-5 w-5 text-signal" /> Nội dung</p>
              <ol className="space-y-2 border-l-2 border-ink/15 text-[14px]">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="-ml-[2px] block border-l-2 border-transparent py-1 pl-3 leading-snug text-zinc-600 transition-colors hover:border-signal hover:text-signal">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="hidden rounded-2xl border border-zinc-200 bg-white p-6 lg:block">
            <p className="font-display text-2xl font-semibold leading-tight">Cần tư vấn chọn mũ?</p>
            <p className="mt-2 text-[14px] text-zinc-600">Nhắn xưởng để được tư vấn kiểu mũ và size phù hợp.</p>
            <div className="mt-4 flex flex-col gap-2">
              <a href="https://zalo.me/0782088333" target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink text-[14px] font-bold text-paper transition-colors hover:bg-signal">
                Nhắn Zalo <ArrowUpRight className="h-4 w-4" />
              </a>
              <a href={tel} className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-zinc-300 text-[14px] font-bold transition-colors hover:border-ink">
                <Phone className="h-4 w-4" /> {SITE_CONFIG.hotlinePrimary}
              </a>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="border-t border-zinc-200 bg-white py-14 lg:py-20" aria-labelledby="lien-quan">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <div className="mb-8 flex items-end justify-between gap-4">
              <h2 id="lien-quan" className="font-display text-[clamp(1.6rem,3vw,2.4rem)] font-semibold">Bài viết liên quan</h2>
              <Link href="/blog" className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-bold text-red-700"><ArrowLeft className="h-4 w-4" /> Tất cả bài viết</Link>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/blog/${r.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors duration-300 hover:border-zinc-400">
                  <div className="relative aspect-[16/10] border-b border-zinc-200 bg-zinc-100">
                    <Image src={r.coverImage} alt={r.title} fill sizes="(max-width:768px) 92vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <p className="text-[13px] font-semibold text-red-700">{r.isPillar ? "Bài nổi bật" : r.category}</p>
                    <h3 className="font-display mt-2 text-xl font-semibold leading-tight">{r.title}</h3>
                    <p className="mt-2 line-clamp-2 text-[14px] text-zinc-600">{r.tldr}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
