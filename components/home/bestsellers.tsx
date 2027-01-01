import { Suspense } from "react";
import { bestsellers } from "@/data/catalog";
import { childrenOf } from "@/lib/category-tree";
import { productsInCategory } from "@/lib/products";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";
import { BestsellersBrowser } from "./bestsellers-browser";

export function Bestsellers() {
  return (
    <Suspense fallback={<BestsellersBrowser products={bestsellers} tabs={[]} />}>
      <BestsellersByCategory />
    </Suspense>
  );
}

async function BestsellersByCategory() {
  const categories = await getStoreCategoriesOrNone();
  const tabs = childrenOf(categories, null)
    .map((category) => ({
      value: category.id,
      label: category.name,
      productIds: productsInCategory(bestsellers, categories, category).map((product) => product.id),
    }))
    .filter((tab) => tab.productIds.length);
  return <BestsellersBrowser products={bestsellers} tabs={tabs} />;
}
