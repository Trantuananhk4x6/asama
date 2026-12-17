import type { Metadata } from "next";
import { Wishlist } from "@/components/product/wishlist";

export const metadata: Metadata = { title: "Mẫu đã lưu", robots: { index: false, follow: true }, alternates: { canonical: "/yeu-thich" } };

export default function WishlistPage() {
  return (
    <div className="mx-auto min-h-[60vh] max-w-[1400px] px-4 py-10 sm:px-8 lg:py-14">
      <h1 className="font-display mb-6 text-3xl font-semibold sm:text-5xl">Mẫu đã lưu</h1>
      <Wishlist />
    </div>
  );
}
