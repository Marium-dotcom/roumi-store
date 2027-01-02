"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { removeProduct } from "@/actions/products";
import { colorPricing } from "@/lib/product-rules";
import { formatPrice } from "@/lib/products";
import type { CategorySummary } from "@/types/category";
import type { ProductSummary } from "@/types/product";
import { SavedItem } from "./saved-item";

export function ProductList({
  categories,
  products,
  onEdit,
  onDeleted,
}: {
  categories: CategorySummary[];
  products: ProductSummary[];
  onEdit: (id: string) => void;
  onDeleted: (product: ProductSummary) => void;
}) {
  const [query, setQuery] = useState("");
  if (!products.length) {
    return <p className="text-secondary-ink">Nothing saved yet. Your first product will show up here.</p>;
  }

  const places = new Map(categories.map((category) => [category.id, category.trail.join(" › ")]));
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = products.filter((product) => {
    const colors = product.colors.map((color) => color.name).join(" ");
    const text = `${product.name} ${colors} ${places.get(product.categoryId) ?? ""}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  return (
    <div className="max-w-4xl">
      <label className="mb-3 flex h-13 items-center gap-3 rounded-full bg-blush px-5 ring-deep focus-within:ring-2">
        <Search aria-hidden="true" className="size-5 shrink-0 text-deep" strokeWidth={1.7} />
        <span className="sr-only">Find a product</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Find by name, color or category"
          className="h-full w-full min-w-0 bg-transparent outline-none placeholder:text-secondary-ink"
        />
      </label>
      <p role="status" className="mb-4 px-5 text-sm text-secondary-ink">
        {found.length} {found.length === 1 ? "product" : "products"}
      </p>
      <ul className="flex flex-col gap-3">
        {found.map((product) => (
          <li key={product.id} className="flex">
            <SavedItem
              name={product.name}
              imageUrl={product.imageUrl}
              badges={[product.isBestseller && "Bestseller", product.isNewlyAdded && "New"].filter((badge) => badge !== false)}
              onEdit={() => onEdit(product.id)}
              remove={() => removeProduct(product.id)}
              onDeleted={() => onDeleted(product)}
            >
              <h3 className="truncate font-medium">{product.name}</h3>
              <p className="truncate text-sm text-secondary-ink">{places.get(product.categoryId) ?? "No category"}</p>
              <PriceAndStock product={product} />
            </SavedItem>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PriceAndStock({ product }: { product: ProductSummary }) {
  const { colors } = product;
  const pricing = colors.length ? colors.map((color) => colorPricing(product, color)) : [product];
  const lowest = Math.min(...pricing.map(({ price }) => price));
  const highest = Math.max(...pricing.map(({ price }) => price));
  const originalPrices = new Set(pricing.map(({ originalPrice }) => originalPrice));
  // Only when it is the same for every color. Otherwise it isn't clear which one it belongs to.
  const originalPrice = lowest === highest && originalPrices.size === 1 ? pricing[0].originalPrice : null;

  return (
    <>
      <p className="text-sm font-medium">
        {lowest === highest ? formatPrice(lowest) : `${formatPrice(lowest)} to ${formatPrice(highest)}`}
        {originalPrice !== null && (
          <s className="ml-2 font-normal text-secondary-ink">
            <span className="sr-only">Before: </span>
            {formatPrice(originalPrice)}
          </s>
        )}
      </p>
      <p className="text-sm text-secondary-ink">{describeStock(product)}</p>
      {colors.length > 0 && (
        <ul aria-label="Colors" className="mt-1.5 flex flex-wrap gap-1.5">
          {colors.map((color, index) => {
            const details = `${color.name || `Color ${index + 1}`}, ${formatPrice(colorPricing(product, color).price)}, ${stockText(color.stock)}`;
            return (
              <li
                key={color.id}
                title={details}
                style={{ backgroundColor: color.hex }}
                className="size-5 rounded-full border border-ink/15"
              >
                <span className="sr-only">{details}</span>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

const stockText = (stock: number | null) => (stock === null ? "stock not filled in" : stock === 0 ? "sold out" : `${stock} in stock`);

/** Such as "12 in stock. Sold out: Ruby". */
function describeStock({ stock, colors }: ProductSummary): string {
  const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);
  if (!colors.length) return capitalize(stockText(stock));
  const list = (title: string, amount: number | null) => {
    const names = colors.flatMap((color, index) => (color.stock === amount ? color.name || `Color ${index + 1}` : []));
    return names.length ? `${title}: ${names.join(", ")}` : "";
  };
  const total = colors.reduce((sum, color) => sum + (color.stock ?? 0), 0);
  return [total ? `${total} in stock` : "", list("Sold out", 0), list("Stock not filled in", null)].filter(Boolean).join(". ");
}
