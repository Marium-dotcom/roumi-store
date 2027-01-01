import { Suspense } from "react";
import { getStoreProductsOrNull } from "@/lib/store-products";
import { NewArrivalsRail } from "./new-arrivals-rail";
import { ProductsFallback } from "./products-fallback";

const MAX_ARRIVALS = 12;

export function NewArrivals() {
  return (
    <Suspense fallback={<ProductsFallback />}>
      <LatestProducts />
    </Suspense>
  );
}

/** Products marked as new, or a bit of space when there are none. */
async function LatestProducts() {
  const products = ((await getStoreProductsOrNull()) ?? []).filter((product) => product.isNewlyAdded).slice(0, MAX_ARRIVALS);
  return products.length ? <NewArrivalsRail products={products} /> : <div className="h-16 lg:h-28" />;
}
