import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { desc, eq } from "drizzle-orm";
import { ArrowRight, BookOpen, UserCheck } from "lucide-react";
import { db, ensureDatabaseReady } from "@/db";
import { posts } from "@/db/schema";
import { PageHero, PromoBanner } from "@/components/ui/banners";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";

export const revalidate = 300; // ISR: tránh gọi Turso ở mỗi lượt xem

export const metadata: Metadata = {
  title: "Cẩm nang mũ bảo hiểm từ xưởng",
  description:
    "Kiến thức thực tế từ xưởng sản xuất mũ bảo hiểm: chọn size vòng đầu, kiểm tra tem CR, bảo quản mũ và hướng dẫn đặt mũ in theo yêu cầu.",
  alternates: { canonical: "/blog" },
};

export default async function BlogHubPage() {
  await ensureDatabaseReady();

  const allPosts = await db
    .select()
    .from(posts)
    .where(eq(posts.status, "published"))
    .orderBy(desc(posts.isPillar), desc(posts.id));

  const pillar = allPosts.find((p) => p.isPillar);
  const clusters = allPosts.filter((p) => !p.isPillar);

  return (
    <>
      <PageHero
        eyebrow="Cẩm nang"
        title="Cẩm nang mũ bảo hiểm từ xưởng"
        tldr="Cách đo size vòng đầu, cách kiểm tra tem CR thật và kiến thức chọn mũ đúng chuẩn — viết từ kinh nghiệm của xưởng sản xuất."
        stage="ba-phan-tu"
        crumbs={<Breadcrumbs inherit items={[{ name: "Trang chủ", url: "/" }, { name: "Cẩm nang", url: "/blog" }]} />}
      />
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

      {pillar && (
        <section className="mb-12">
          <Link
            href={`/blog/${pillar.slug}`}
            className="group grid overflow-clip rounded-2xl border border-zinc-200 bg-white transition-[border-color,box-shadow] duration-300 hover:border-zinc-400 hover:shadow-[0_18px_40px_-24px_rgba(27,26,28,.5)] lg:grid-cols-12"
          >
            <div className="relative min-h-64 lg:col-span-5">
              <Image
                src={pillar.coverImage}
                alt={pillar.title}
                fill
                sizes="(max-width:1024px) 92vw, 520px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
              <span className="w-fit text-[14px] font-semibold text-red-700">
                Bài nổi bật
              </span>
              <h2 className="font-display mt-2 text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold leading-snug transition-colors group-hover:text-red-700">
                {pillar.title}
              </h2>
              <p className="mt-3 text-[16px] leading-relaxed text-zinc-600">{pillar.tldr}</p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[14px] text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-red-700" />
                  {pillar.authorName}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-ink">
                  Đọc cẩm nang đầy đủ <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </Link>
        </section>
      )}

      <section className="grid gap-5 md:grid-cols-3">
        {clusters.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex flex-col overflow-clip rounded-2xl border border-zinc-200 bg-white transition-[border-color,box-shadow] duration-300 hover:border-zinc-400 hover:shadow-[0_18px_40px_-24px_rgba(27,26,28,.5)]"
          >
            <div className="relative aspect-[16/10] bg-zinc-100">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                sizes="(max-width:768px) 92vw, 30vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <span className="w-fit text-[13px] font-semibold text-red-700">
                {post.category}
              </span>
              <h2 className="font-display mt-1.5 text-[19px] font-bold leading-snug text-ink transition-colors group-hover:text-red-700">
                {post.title}
              </h2>
              <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-zinc-600">{post.tldr}</p>
              <div className="mt-auto pt-4 text-[13px] text-zinc-600">
                {post.authorName} • Cập nhật {post.updatedAt}
              </div>
            </div>
          </Link>
        ))}
      </section>
      <PromoBanner image="/images/banners/quality.jpg" eyebrow="Kiến thức từ xưởng" title={"Đọc trước,\nchọn mũ đúng."} body="Cách đo size, cách kiểm tra tem CR và những lỗi thường gặp khi mua mũ bảo hiểm." cta={{ label: "Xem sản phẩm", href: "/mu-bao-hiem" }} />
    </div>
    </>
  );
}
