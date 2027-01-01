"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/ui/section-heading";
import type { ProductSummary } from "@/types/product";

/** How many fit beside each other on a tablet. */
const ALWAYS_VISIBLE = 2;

/** A swipeable rail that runs off the right edge of the screen. */
export function NewArrivalsRail({ products }: { products: ProductSummary[] }) {
  const rail = useRef<HTMLUListElement>(null);

  function scroll(direction: 1 | -1) {
    const step = rail.current?.firstElementChild?.clientWidth ?? 300;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.current?.scrollBy({ left: direction * (step + 24), behavior: reduceMotion ? "auto" : "smooth" });
  }

  const arrow =
    "grid size-12 place-items-center rounded-full border border-line text-deep transition-colors duration-300 hover:border-deep hover:bg-deep hover:text-white";

  return (
    <section aria-labelledby="new-arrivals" className="overflow-hidden py-16 lg:py-28">
      <div className="shell">
        <SectionHeading
          id="new-arrivals"
          title="New Arrivals"
          text="Fresh little things, just unpacked."
          action={products.length > ALWAYS_VISIBLE && (
            <div className="flex gap-2 max-md:hidden">
              <button type="button" aria-label="Previous arrivals" onClick={() => scroll(-1)} className={arrow}>
                <ArrowLeft aria-hidden="true" className="size-5" />
              </button>
              <button type="button" aria-label="More arrivals" onClick={() => scroll(1)} className={arrow}>
                <ArrowRight aria-hidden="true" className="size-5" />
              </button>
            </div>
          )}
        />
        <ul
          ref={rail}
          className="no-scrollbar mr-[calc(50%-50vw)] flex snap-x gap-4 overflow-x-auto pb-4 pr-[calc(50vw-50%)] max-lg:-ml-4 max-lg:scroll-pl-4 max-lg:pl-4 lg:gap-6"
        >
          {products.map((product) => (
            <li key={product.id} className="w-[68vw] max-w-72 shrink-0 snap-start lg:w-[19.5rem] lg:max-w-none">
              <ProductCard product={product} sizes="312px" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
