"use client";

import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { useStore } from "@/lib/store";
import { ProductGrid } from "./product-grid";

export function WishlistView() {
  const ids = useStore((state) => state.wishlist);
  const products = useStore((state) => state.products);
  const catalog = useStore((state) => state.catalog);
  const saved = ids.flatMap((id) => products.find((product) => product.id === id) ?? []);

  if (!saved.length && ids.length && catalog !== "ready") {
    return (
      <p role="status" className="py-14 text-center text-secondary-ink">
        {catalog === "loading" ? "One moment…" : "We can’t load your wishlist right now. It’s still saved on this device."}
      </p>
    );
  }

  if (!saved.length) {
    return (
      <EmptyState title="No favourites yet" text="Tap the heart on anything you love and it will wait for you here.">
        <ButtonLink href="/shop">Find something pretty</ButtonLink>
      </EmptyState>
    );
  }
  return <ProductGrid products={saved} />;
}
