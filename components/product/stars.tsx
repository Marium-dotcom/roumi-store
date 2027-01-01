import { Star } from "lucide-react";

const Row = ({ className }: { className: string }) => (
  <span className={`flex w-max gap-0.5 ${className}`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star key={star} className="size-3.5 fill-current" strokeWidth={0} />
    ))}
  </span>
);

export function Stars({ rating, showValue = true }: { rating: number; showValue?: boolean }) {
  return (
    <span role="img" aria-label={`Rated ${rating} out of 5`} className="flex items-center gap-1.5 text-xs text-secondary-ink">
      <span aria-hidden="true" className="relative">
        <Row className="text-line" />
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(rating / 5) * 100}%` }}>
          <Row className="text-primary" />
        </span>
      </span>
      {showValue && <span aria-hidden="true">{rating.toFixed(1)}</span>}
    </span>
  );
}
