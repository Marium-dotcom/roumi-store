/** Shows the most useful thing to know: sold out first, then a discount, then new. */
export function ProductBadge({
  soldOut,
  discount,
  isNew,
  className = "",
}: {
  soldOut: boolean;
  /** In percent, or 0 without one. */
  discount: number;
  isNew: boolean;
  className?: string;
}) {
  if (!soldOut && !discount && !isNew) return null;
  const style = soldOut ? "bg-ink text-white" : discount ? "bg-deep text-white" : "bg-white text-deep";
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style} ${className}`}>
      {soldOut ? (
        "Sold out"
      ) : discount ? (
        <>
          <span className="sr-only">Discount: </span>
          -{discount}%
        </>
      ) : (
        "New"
      )}
    </span>
  );
}
