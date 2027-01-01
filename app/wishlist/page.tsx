import type { Metadata } from "next";
import { PageBanner } from "@/components/product/catalog-page";
import { WishlistView } from "@/components/product/wishlist-view";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <>
      <PageBanner title="Wishlist" description="Everything you have your heart set on, saved on this device." />
      <section aria-label="Saved products" className="shell py-10 lg:py-14">
        <WishlistView />
      </section>
    </>
  );
}
