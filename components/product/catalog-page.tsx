import { Suspense } from "react";
import { Bow } from "@/components/brand/decor";
import { Breadcrumb, type Crumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import type { ProductSummary } from "@/types/product";
import { ProductBrowser, ProductBrowserFallback } from "./product-browser";

interface BannerProps {
  title: string;
  description?: string;
  /** Pages above this one. */
  crumbs?: Crumb[];
}

export function CatalogPage({
  products,
  links,
  empty = <EmptyCategory />,
  ...banner
}: BannerProps & {
  products: ProductSummary[];
  /** Links to related categories, shown above the products. */
  links?: React.ReactNode;
  /** Shown when there are no products at all. */
  empty?: React.ReactNode;
}) {
  return (
    <>
      <PageBanner {...banner} />
      <section aria-label="Products" className="shell py-8 lg:py-12">
        {links}
        {products.length ? (
          <Suspense fallback={<ProductBrowserFallback products={products} />}>
            <ProductBrowser products={products} />
          </Suspense>
        ) : (
          empty
        )}
      </section>
    </>
  );
}

function EmptyCategory() {
  return (
    <EmptyState title="Nothing here just yet" text="There are no pieces in this category. Have a look at everything else.">
      <ButtonLink href="/shop">Shop all</ButtonLink>
    </EmptyState>
  );
}

export function PageBanner({ title, description, crumbs = [] }: BannerProps) {
  return (
    <div className="relative overflow-hidden bg-linear-to-r from-soft to-blush">
      <div className="shell relative py-12 lg:py-20">
        {crumbs.length > 0 && <Breadcrumb crumbs={crumbs} current={title} className="-mt-4 mb-3" />}
        <h1 className="break-words font-serif text-5xl leading-none tracking-tight lg:text-8xl">{title}</h1>
        {description && <p className="mt-4 max-w-md text-secondary-ink lg:text-lg">{description}</p>}
        <Bow className="pointer-events-none absolute -right-6 top-1/2 w-44 -translate-y-1/2 rotate-12 text-primary opacity-15 lg:right-10 lg:w-80" />
      </div>
    </div>
  );
}
