import type { Metadata } from "next";
import { Checkout } from "@/components/cart/checkout";
import { RecentlyViewed } from "@/components/product/product-strip";

export const metadata: Metadata = { title: "Giỏ hàng", robots: { index: false, follow: true }, alternates: { canonical: "/gio-hang" } };

export default function CartPage() {
  return (
    <>
      <div className="mx-auto min-h-[60vh] max-w-[1400px] px-4 py-10 sm:px-8 lg:py-14"><Checkout /></div>
      <RecentlyViewed />
    </>
  );
}
