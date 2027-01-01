import { Suspense } from "react";
import { Bow } from "@/components/brand/decor";
import type { Product } from "@/types/catalog";
import type { ChipOption } from "./filter-chips";
import { ProductBrowser, ProductBrowserFallback } from "./product-browser";

export function CatalogPage({
  title,
  description,
  products,
  chips,
}: {
  title: string;
  description: string;
  products: Product[];
  chips: ChipOption[];
}) {
  return (
    <>
      <PageBanner title={title} description={description} />
      <section aria-label="Products" className="shell py-8 lg:py-12">
        <Suspense fallback={<ProductBrowserFallback products={products} chips={chips} />}>
          <ProductBrowser products={products} chips={chips} />
        </Suspense>
      </section>
    </>
  );
}

export function PageBanner({ title, description }: { title: string; description: string }) {
  return (
    <div className="relative overflow-hidden bg-linear-to-r from-soft to-blush">
      <div className="shell relative py-12 lg:py-20">
        <h1 className="font-serif text-5xl leading-none tracking-tight lg:text-8xl">{title}</h1>
        <p className="mt-4 max-w-md text-secondary-ink lg:text-lg">{description}</p>
        <Bow className="pointer-events-none absolute -right-6 top-1/2 w-44 -translate-y-1/2 rotate-12 text-primary opacity-15 lg:right-10 lg:w-80" />
      </div>
    </div>
  );
}
