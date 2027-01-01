import type { Pricing } from "@/lib/product-rules";
import { formatPrice } from "@/lib/products";

export function Price({
  pricing: { price, originalPrice, varies = false },
  className = "",
}: {
  /** With varies, this is the lowest of several prices. */
  pricing: Pricing & { varies?: boolean };
  className?: string;
}) {
  return (
    <span className={`flex flex-wrap items-baseline gap-x-2.5 tabular-nums ${className}`}>
      <span className="font-semibold text-deep">
        <span className="sr-only">Price: </span>
        {varies && "From "}
        {formatPrice(price)}
      </span>
      {originalPrice !== null && (
        <span className="text-[0.85em] text-secondary-ink">
          <span className="sr-only">Original price: </span>
          <s>{formatPrice(originalPrice)}</s>
        </span>
      )}
    </span>
  );
}
