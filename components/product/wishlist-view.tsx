"use client";

import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { getProduct } from "@/data/catalog";
import { useStore } from "@/lib/store";
import { ProductGrid } from "./product-grid";

export function WishlistView() {
  const ids = useStore((state) => state.wishlist);
  const saved = ids.flatMap((id) => getProduct(id) ?? []);

  if (!saved.length) {
    return (
      <EmptyState title="No favourites yet" text="Tap the heart on anything you love and it will wait for you here.">
        <ButtonLink href="/shop">Find something pretty</ButtonLink>
      </EmptyState>
    );
  }
  return <ProductGrid products={saved} />;
}
