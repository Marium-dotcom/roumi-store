/** Shows the most useful thing to know: sold out first, then a discount, then new. */
export function ProductBadge({
  soldOut,
  discount,
  isNew,
  className = "",
}: {
  soldOut: boolean;
  discount: { percent: number; varies: boolean };
  isNew: boolean;
  className?: string;
}) {
  if (!soldOut && !discount.percent && !isNew) return null;
  const style = soldOut ? "bg-ink text-white" : discount.percent ? "bg-deep text-white" : "bg-white text-deep";
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style} ${className}`}>
      {soldOut ? (
        "Sold out"
      ) : discount.percent ? (
        <>
          <span className="sr-only">Discount: </span>
          {discount.varies ? "Up to " : "-"}
          {discount.percent}%
        </>
      ) : (
        "New"
      )}
    </span>
  );
}
