import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { cache } from "react";
import { getProducts } from "@/lib/product-records";
import { MAX_QUANTITY, PRODUCTS_TAG } from "@/lib/product-rules";
import type { ProductSummary } from "@/types/product";

/** Customers only need to know whether they can add more, not how much there is exactly. */
const capStock = (stock: number | null) => (stock === null ? null : Math.min(stock, MAX_QUANTITY));

async function readProducts(): Promise<ProductSummary[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("minutes");
  return (await getProducts()).map((product) => ({
    ...product,
    stock: capStock(product.stock),
    colors: product.colors.map((color) => ({ ...color, stock: capStock(color.stock) })),
  }));
}

/** Products for the store pages, newest first. Kept and refreshed the same way as the categories. */
export const getStoreProducts = cache(async () => {
  await connection();
  return readProducts();
});

/** For parts of a page that should still work when the database is down. Null means it couldn't be read. */
export const getStoreProductsOrNull = cache(async () => {
  await connection();
  try {
    return await readProducts();
  } catch (error) {
    console.error("Could not load the products:", error);
    return null;
  }
});
