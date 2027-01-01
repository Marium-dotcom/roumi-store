import type { Metadata } from "next";
import { CatalogPage } from "@/components/product/catalog-page";
import { categories, products } from "@/data/catalog";

const description = "Every accessory and beauty essential, all in one place.";

export const metadata: Metadata = { title: "Shop all", description };

export default function ShopPage() {
  return (
    <CatalogPage
      title="Shop all"
      description={description}
      products={products}
      chips={categories.map(({ slug, name }) => ({ value: slug, label: name }))}
    />
  );
}
