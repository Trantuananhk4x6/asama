import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { CatalogBrowser } from "@/components/product/catalog-browser";
import { CategoryHero, CategorySwitch } from "@/components/product/category-hero";
import { RecentlyViewed } from "@/components/product/product-strip";
import { PromoBanner, TrustBar } from "@/components/ui/banners";
import { getCatalog } from "@/lib/catalog";
import { hrefOf, isFiltered, parseState, runQuery, type RawParams } from "@/lib/catalog-query";
import { ALL_THEME } from "@/lib/category-theme";

type Props = { searchParams: Promise<RawParams> };
const PATH = "/mu-bao-hiem";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const state = parseState(await searchParams);
  const custom = isFiltered(state) || state.sort !== "mac-dinh" || state.size !== 24;
  const paged = !custom && state.page > 1;
  return {
    title: state.q ? `Tìm “${state.q}”` : `Mũ Bảo Hiểm Các Loại${paged ? ` – Trang ${state.page}` : ""}`,
    description:
      "Mũ bảo hiểm nhựa ABS nguyên sinh, chuẩn QCVN 2:2021/BKHCN, tem CR. Giao toàn quốc, nhận in theo yêu cầu cho doanh nghiệp.",
    alternates: { canonical: paged ? `${PATH}?trang=${state.page}` : PATH },
    ...(custom ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CatalogHubPage({ searchParams }: Props) {
  const [sp, catalog] = await Promise.all([searchParams, getCatalog()]);
  const state = parseState(sp);
  const names = Object.fromEntries(catalog.categories.map((c) => [c.slug, c.shortName]));
  const counts: Record<string, number> = {};
  for (const p of catalog.products) counts[p.categorySlug] = (counts[p.categorySlug] ?? 0) + 1;
  const result = runQuery(catalog.products, state, names);
  if (state.page > result.pages) redirect(hrefOf(PATH, state, { page: result.pages }));

  return (
    <>
      <CategoryHero
        theme={ALL_THEME}
        title={state.q ? `Tìm “${state.q}”` : "Mũ bảo hiểm"}
        desc="Mũ nhựa ABS nguyên sinh, đạt QCVN 2:2021/BKHCN và dán tem hợp quy CR. Bán lẻ và in theo yêu cầu, giao toàn quốc."
        count={result.total}
        crumbs={<Breadcrumbs inherit items={[{ name: "Trang chủ", url: "/" }, { name: "Mũ bảo hiểm", url: PATH }]} />}
      />
      <CategorySwitch categories={catalog.categories} counts={counts} />

      <section className="bg-paper py-8 lg:py-12" aria-label="Danh sách sản phẩm">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
          <CatalogBrowser path={PATH} state={state} result={result} categoryNames={names} />
        </div>
      </section>

      <TrustBar />
      <RecentlyViewed />
      <PromoBanner />
    </>
  );
}
