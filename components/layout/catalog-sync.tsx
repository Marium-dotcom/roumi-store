"use client";

import { useEffect } from "react";
import { setCatalog } from "@/lib/store";
import type { ProductSummary } from "@/types/product";

/**
 * Hands the products to the bag, wishlist and search. Every visit loads all of
 * them, which suits a boutique. With thousands, load them on demand instead.
 */
export function CatalogSync({ products }: { products: ProductSummary[] | null }) {
  useEffect(() => setCatalog(products), [products]);
  return null;
}
