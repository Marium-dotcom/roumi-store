import { formatPrice } from "@/lib/products";
import type { Product } from "@/types/catalog";

export function Price({ product, className = "" }: { product: Product; className?: string }) {
  return (
    <span className={`flex flex-wrap items-baseline gap-x-2.5 tabular-nums ${className}`}>
      <span className="font-semibold text-deep">
        <span className="sr-only">Price: </span>
        {formatPrice(product.price)}
      </span>
      {product.originalPrice && (
        <span className="text-[0.85em] text-secondary-ink">
          <span className="sr-only">Original price: </span>
          <s>{formatPrice(product.originalPrice)}</s>
        </span>
      )}
    </span>
  );
}
