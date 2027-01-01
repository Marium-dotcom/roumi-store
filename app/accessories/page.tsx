import type { Metadata } from "next";
import { CatalogPage } from "@/components/product/catalog-page";
import { getCategory, products } from "@/data/catalog";

const category = getCategory("accessories");

export const metadata: Metadata = { title: category.name, description: category.description };

export default function AccessoriesPage() {
  return (
    <CatalogPage
      title={category.name}
      description={category.description}
      products={products.filter((product) => product.category === category.slug)}
      chips={category.subcategories.map(({ slug, name }) => ({ value: slug, label: name }))}
    />
  );
}
