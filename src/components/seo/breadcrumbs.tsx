import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { buildBreadcrumbSchema, type BreadcrumbItem } from "@/lib/schema-jsonld";
import { JsonLd } from "./json-ld";
import { IntentLink } from "@/components/layout/intent-link";

export function Breadcrumbs({ items, onDark = false, inherit = false }: { items: BreadcrumbItem[]; onDark?: boolean; /** Lấy màu chữ của khối cha (nền sân khấu màu). */ inherit?: boolean }) {
  const schema = buildBreadcrumbSchema(items);

  return (
    <>
      <JsonLd data={schema} />
      <nav
        aria-label="Breadcrumb"
        className={`flex flex-wrap items-center gap-1.5 text-[13px] font-semibold ${
          inherit ? "" : onDark ? "uppercase tracking-wide text-paper/60" : "mb-6 uppercase tracking-wide text-zinc-500"
        }`}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <span key={item.url} className="inline-flex items-center gap-1.5">
              {index > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
              {isLast ? (
                <span className={inherit ? "" : onDark ? "text-hazard" : "text-red-700"} aria-current="page">
                  {item.name}
                </span>
              ) : item.url === "/" ? (
                // Trang chủ nặng (~70 KB JS + RSC): chỉ tải trước khi khách rê/chạm, không phải ngay khi breadcrumb hiện ra.
                <IntentLink href="/" className={`link-draw ${inherit ? "" : onDark ? "hover:text-paper" : "hover:text-ink"}`}>
                  {item.name}
                </IntentLink>
              ) : (
                <Link href={item.url} className={`link-draw ${inherit ? "" : onDark ? "hover:text-paper" : "hover:text-ink"}`}>
                  {item.name}
                </Link>
              )}
            </span>
          );
        })}
      </nav>
    </>
  );
}
