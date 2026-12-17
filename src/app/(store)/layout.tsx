import { Navbar } from "@/components/layout/navbar";
import { CollectionGrid } from "@/components/product/collection-grid";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { FloatingCroDock } from "@/components/layout/floating-cro-dock";
import { ScrollProgressBar } from "@/components/ui/scroll-progress";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ScrollProgressBar />
      <Navbar />
      <main id="noi-dung">
        {children}
        <CollectionGrid />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingCroDock />
    </>
  );
}
