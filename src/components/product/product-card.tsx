"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "@/db/schema";
import { formatVND } from "@/lib/site-config";
import { themeOf } from "@/lib/category-theme";
import { useStore } from "@/components/providers/store-provider";

type Variant = { size: string; color: string; colorHex: string; sku: string; priceDelta?: number };

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { addToCart, wishlist, toggleWish } = useStore();
  const images: string[] = JSON.parse(product.imagesJson || "[]");
  const mainImage = images[0] || "/images/helmet-a152.jpg";
  const variants: Variant[] = JSON.parse(product.variantsJson || "[]");
  const href = `/mu-bao-hiem/${product.categorySlug}/${product.slug}`;
  const theme = themeOf(product.categorySlug);
  const saved = wishlist.includes(product.slug);
  const hasPrice = product.price > 0;
  const sizes = "(max-width:640px) 46vw, (max-width:1024px) 46vw, 25vw";

  function handleQuickAdd() {
    const first = variants[0];
    addToCart(
      {
        sku: first?.sku || product.sku,
        slug: product.slug,
        categorySlug: product.categorySlug,
        name: product.name,
        variant: first ? `${first.size}, ${first.color}` : "Size, màu xưởng tư vấn",
        price: product.price + (first?.priceDelta || 0),
        qty: 1,
        image: mainImage,
      },
      { open: false },
    );
  }

  return (
    <article className="group relative flex h-full flex-col overflow-clip rounded-2xl border border-zinc-200 bg-white transition-[border-color,box-shadow] duration-300 hover:border-zinc-400 hover:shadow-[0_18px_40px_-24px_rgba(27,26,28,.5)]">
      <Link href={href} className="relative block aspect-square overflow-hidden bg-white">
        <Image
          src={mainImage}
          alt={product.name}
          fill
          priority={priority}
          sizes={sizes}
          className={`object-contain p-3 transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.04] ${images[1] ? "[@media(hover:hover)]:group-hover:opacity-0" : ""}`}
        />
        {images[1] && (
          <Image src={images[1]} alt="" fill sizes={sizes} loading="lazy" className="object-contain p-3 opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover:opacity-100" />
        )}
      </Link>
      <button
        type="button"
        onClick={() => toggleWish(product.slug, product.name)}
        aria-pressed={saved}
        aria-label={saved ? `Bỏ lưu ${product.name}` : `Lưu ${product.name}`}
        className="absolute right-2 top-2 z-10 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white/85 text-ink transition-colors hover:text-signal"
      >
        <Heart className={`h-5 w-5 ${saved ? "fill-signal text-signal" : ""}`} />
      </button>

      <div className="flex flex-1 flex-col border-t border-zinc-200 p-3 sm:p-4">
        <p className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-600">
          <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: theme.base }} />
          {theme.label}
          {product.reviewCount > 0 && (
            <span className="ml-auto inline-flex items-center gap-1 font-bold text-ink">
              <Star className="h-3 w-3 fill-hazard" /> {product.ratingValue}
            </span>
          )}
        </p>
        <h3 className="mt-1.5 line-clamp-3 text-[14px] sm:line-clamp-2 font-semibold leading-snug sm:text-[15px]">
          <Link href={href} className="transition-colors hover:text-signal">{product.name}</Link>
        </h3>
        <div className="mt-auto pt-3">
          <p className="flex flex-wrap items-baseline gap-x-2 text-[15px] font-bold sm:text-[17px]">
            {hasPrice ? formatVND(product.price) : <span className="text-[14px] font-medium text-zinc-600">Giá theo số lượng</span>}
            {hasPrice && product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-[13px] font-normal text-zinc-500 line-through">{formatVND(product.compareAtPrice)}</span>
            )}
          </p>
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Thêm ${product.name} vào giỏ`}
            className="mt-2.5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-3 text-[13px] font-bold text-paper transition-colors hover:bg-signal sm:text-[14px]"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" /> Thêm vào giỏ
          </button>
        </div>
      </div>
    </article>
  );
}
