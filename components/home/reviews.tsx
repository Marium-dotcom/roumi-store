import { Bow } from "@/components/brand/decor";
import { Stars } from "@/components/product/stars";
import { SectionHeading } from "@/components/ui/section-heading";
import { reviews } from "@/data/site";

export function Reviews() {
  const [lead, ...others] = reviews;
  return (
    <section aria-labelledby="reviews" className="shell py-16 lg:py-28">
      <SectionHeading id="reviews" title="Love notes" text="What our customers say about their Roumi finds." />
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:gap-6">
        <Quote review={lead} large />
        <div className="grid gap-4 md:max-lg:grid-cols-2 lg:gap-6">
          {others.map((review) => (
            <Quote key={review.id} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Quote({ review, large = false }: { review: (typeof reviews)[number]; large?: boolean }) {
  return (
    <figure className={`relative flex flex-col rounded-[2rem] p-7 lg:p-10 ${large ? "bg-soft" : "border border-line bg-white"}`}>
      <Stars rating={review.rating} showValue={false} />
      <blockquote
        className={`mb-8 mt-5 font-serif ${large ? "text-[1.75rem] leading-[1.25] sm:text-4xl lg:text-5xl lg:leading-[1.18]" : "text-xl leading-snug"}`}
      >
        <p>“{review.quote}”</p>
      </blockquote>
      <figcaption className="mt-auto text-sm text-secondary-ink">
        <span className="font-semibold text-ink">{review.name}</span>, {review.city}
      </figcaption>
      {large && <Bow className="absolute bottom-8 right-8 w-24 -rotate-6 text-primary opacity-30 max-lg:hidden" />}
    </figure>
  );
}
