import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogPage } from "@/components/product/catalog-page";
import { CategoryLinks } from "@/components/product/category-links";
import { products } from "@/data/catalog";
import { categoryHref, childrenOf } from "@/lib/category-tree";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";

const description = "Every accessory and beauty essential, all in one place.";
const everything = { label: "All", href: "/shop", isCurrent: true };

export const metadata: Metadata = { title: "Shop all", description };

export default function ShopPage() {
  return (
    <CatalogPage
      title="Shop all"
      description={description}
      products={products}
      links={
        <Suspense fallback={<CategoryLinks links={[everything]} />}>
          <MainCategoryLinks />
        </Suspense>
      }
    />
  );
}

async function MainCategoryLinks() {
  const categories = childrenOf(await getStoreCategoriesOrNone(), null);
  return (
    <CategoryLinks
      links={[everything, ...categories.map((category) => ({ label: category.name, href: categoryHref(category) }))]}
    />
  );
}
