import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { CatalogBrowser } from "@/components/product/catalog-browser";
import { CategoryHero, CategorySwitch } from "@/components/product/category-hero";
import { RecentlyViewed } from "@/components/product/product-strip";
import { PromoBanner, TrustBar } from "@/components/ui/banners";
import { getCatalog } from "@/lib/catalog";
import { hrefOf, isFiltered, parseState, runQuery, type RawParams } from "@/lib/catalog-query";
import { themeOf } from "@/lib/category-theme";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<RawParams> };

const PROMO_IMG: Record<string, string> = {
  fullface: "/images/banners/fullface.jpg",
  "tre-em": "/images/banners/kids.jpg",
  "nua-dau": "/images/banners/half.jpg",
};

async function load({ params, searchParams }: Props) {
  const [{ category }, sp, catalog] = await Promise.all([params, searchParams, getCatalog()]);
  const cat = catalog.categories.find((c) => c.slug === category);
  return { cat, state: { ...parseState(sp), kieu: [] }, catalog };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { cat, state } = await load(props);
  if (!cat) return { title: "Danh mục không tồn tại" };
  const path = `/mu-bao-hiem/${cat.slug}`;
  const custom = isFiltered(state) || state.sort !== "mac-dinh" || state.size !== 24;
  const paged = !custom && state.page > 1;
  return {
    title: `${cat.name} chuẩn QCVN${paged ? ` – Trang ${state.page}` : ""}`,
    description: cat.tldr.length > 155 ? cat.tldr.slice(0, 152).trimEnd() + "…" : cat.tldr,
    alternates: { canonical: paged ? `${path}?trang=${state.page}` : path },
    ...(custom ? { robots: { index: false, follow: true } } : {}),
    openGraph: { title: cat.name, description: cat.tldr.slice(0, 155), url: path, type: "website" },
  };
}

export default async function CategoryPage(props: Props) {
  const { cat, state, catalog } = await load(props);
  if (!cat) notFound();

  const path = `/mu-bao-hiem/${cat.slug}`;
  const names = Object.fromEntries(catalog.categories.map((c) => [c.slug, c.shortName]));
  const counts: Record<string, number> = {};
  for (const p of catalog.products) counts[p.categorySlug] = (counts[p.categorySlug] ?? 0) + 1;
  const result = runQuery(catalog.products.filter((p) => p.categorySlug === cat.slug), state, names);
  // ?trang=99 trùng nội dung trang cuối: chuyển về trang cuối
  if (state.page > result.pages) redirect(hrefOf(path, state, { page: result.pages }));

  return (
    <>
      <CategoryHero
        theme={themeOf(cat.slug)}
        title={cat.name}
        desc={cat.description}
        count={counts[cat.slug] ?? 0}
        crumbs={
          <Breadcrumbs
            inherit
            items={[
              { name: "Trang chủ", url: "/" },
              { name: "Mũ bảo hiểm", url: "/mu-bao-hiem" },
              { name: cat.shortName, url: path },
            ]}
          />
        }
      >
        <Link href="/blog/cach-chon-size-mu-bao-hiem" className="underline decoration-2 underline-offset-4">Cách chọn size</Link>
        <Link href="/blog/cach-kiem-tra-tem-cr-that-gia" className="underline decoration-2 underline-offset-4">Kiểm tra tem CR</Link>
      </CategoryHero>
      <CategorySwitch categories={catalog.categories} counts={counts} current={cat.slug} />

      <section className="bg-paper py-8 lg:py-12" aria-label={`Sản phẩm ${cat.shortName}`}>
        <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
          <CatalogBrowser path={path} state={state} result={result} categoryNames={names} />
        </div>
      </section>

      <TrustBar />
      <RecentlyViewed />
      <PromoBanner
        cta={{ label: "Hướng dẫn chọn size", href: "/blog/cach-chon-size-mu-bao-hiem" }}
        image={PROMO_IMG[cat.slug] ?? "/images/banners/road.jpg"}
        eyebrow="Mua lẻ & đặt số lượng"
        title={"Chọn đúng size.\nĐội đúng chuẩn."}
        body="Không chắc size vòng đầu? Đo theo hướng dẫn 30 giây hoặc gọi xưởng để được tư vấn trực tiếp."
      />
    </>
  );
}
