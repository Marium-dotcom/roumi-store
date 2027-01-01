import { discountPercent } from "@/lib/products";
import type { Product } from "@/types/catalog";

export function ProductBadge({ product, className = "" }: { product: Product; className?: string }) {
  const discount = discountPercent(product);
  if (!discount && !product.isNew) return null;
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${discount ? "bg-deep text-white" : "bg-white text-deep"} ${className}`}
    >
      {discount ? (
        <>
          <span className="sr-only">Discount: </span>-{discount}%
        </>
      ) : (
        "New"
      )}
    </span>
  );
}
