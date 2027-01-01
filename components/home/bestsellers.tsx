import { Suspense } from "react";
import { childrenOf } from "@/lib/category-tree";
import { productsInCategory } from "@/lib/products";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";
import { getStoreProductsOrNull } from "@/lib/store-products";
import { BestsellersBrowser } from "./bestsellers-browser";
import { ProductsFallback } from "./products-fallback";

const MAX_BESTSELLERS = 8;

export function Bestsellers() {
  return (
    <Suspense fallback={<ProductsFallback />}>
      <BestsellersByCategory />
    </Suspense>
  );
}

/** Products marked as bestsellers, or nothing when there are none. */
async function BestsellersByCategory() {
  const [categories, products] = await Promise.all([getStoreCategoriesOrNone(), getStoreProductsOrNull()]);
  const bestsellers = (products ?? []).filter((product) => product.isBestseller).slice(0, MAX_BESTSELLERS);
  if (!bestsellers.length) return null;

  const tabs = childrenOf(categories, null)
    .map((category) => ({
      value: category.id,
      label: category.name,
      productIds: productsInCategory(bestsellers, categories, category).map((product) => product.id),
    }))
    .filter((tab) => tab.productIds.length);
  // With everything in one category, filtering would change nothing.
  return <BestsellersBrowser products={bestsellers} tabs={tabs.length > 1 ? tabs : []} />;
}
