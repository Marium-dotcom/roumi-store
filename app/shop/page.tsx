import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogPage, PageBanner } from "@/components/product/catalog-page";
import { CategoryLinks } from "@/components/product/category-links";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { categoryHref, childrenOf } from "@/lib/category-tree";
import { getStoreCategoriesOrNone } from "@/lib/store-categories";
import { getStoreProducts } from "@/lib/store-products";

const title = "Shop all";
const description = "Every accessory and beauty essential, all in one place.";

export const metadata: Metadata = { title, description };

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopFallback />}>
      <Shop />
    </Suspense>
  );
}

async function Shop() {
  const [products, categories] = await Promise.all([getStoreProducts(), getStoreCategoriesOrNone()]);
  const links = childrenOf(categories, null).map((category) => ({ label: category.name, href: categoryHref(category) }));
  return (
    <CatalogPage
      title={title}
      description={description}
      products={products}
      links={<CategoryLinks links={[{ label: "All", href: "/shop", isCurrent: true }, ...links]} />}
      empty={
        <EmptyState title="Nothing here just yet" text="We’re still filling our shelves. Please come back soon.">
          <ButtonLink href="/">Back to home</ButtonLink>
        </EmptyState>
      }
    />
  );
}

function ShopFallback() {
  return (
    <>
      <PageBanner title={title} description={description} />
      <div role="status" className="min-h-dvh">
        <span className="sr-only">Loading</span>
      </div>
    </>
  );
}
