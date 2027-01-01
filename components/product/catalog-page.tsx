import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { Bow } from "@/components/brand/decor";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import type { Product } from "@/types/catalog";
import { ProductBrowser, ProductBrowserFallback } from "./product-browser";

interface Crumb {
  label: string;
  href: string;
}

interface BannerProps {
  title: string;
  description?: string;
  /** Pages above this one. */
  crumbs?: Crumb[];
}

export function CatalogPage({
  products,
  links,
  ...banner
}: BannerProps & {
  products: Product[];
  /** Links to related categories, shown above the products. */
  links?: React.ReactNode;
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
          <EmptyState title="Nothing here just yet" text="There are no pieces in this category. Have a look at everything else.">
            <ButtonLink href="/shop">Shop all</ButtonLink>
          </EmptyState>
        )}
      </section>
    </>
  );
}

export function PageBanner({ title, description, crumbs = [] }: BannerProps) {
  return (
    <div className="relative overflow-hidden bg-linear-to-r from-soft to-blush">
      <div className="shell relative py-12 lg:py-20">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="-mt-4 mb-3">
            <ol className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-secondary-ink">
              {crumbs.map(({ label, href }) => (
                <li key={href} className="flex items-center gap-2">
                  <Link href={href} className="inline-flex min-h-11 items-center transition-colors hover:text-deep">
                    {label}
                  </Link>
                  <ChevronRight aria-hidden="true" className="size-4 text-deep" />
                </li>
              ))}
              <li aria-current="page">{title}</li>
            </ol>
          </nav>
        )}
        <h1 className="break-words font-serif text-5xl leading-none tracking-tight lg:text-8xl">{title}</h1>
        {description && <p className="mt-4 max-w-md text-secondary-ink lg:text-lg">{description}</p>}
        <Bow className="pointer-events-none absolute -right-6 top-1/2 w-44 -translate-y-1/2 rotate-12 text-primary opacity-15 lg:right-10 lg:w-80" />
      </div>
    </div>
  );
}
