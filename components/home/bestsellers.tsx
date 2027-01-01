"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { FilterChips } from "@/components/product/filter-chips";
import { ProductGrid } from "@/components/product/product-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { bestsellers, categories } from "@/data/catalog";

const options = [
  { value: "all", label: "All" },
  ...categories.map((category) => ({ value: category.slug as string, label: category.name })),
];

export function Bestsellers() {
  const [category, setCategory] = useState("all");
  const visible = bestsellers.filter((product) => category === "all" || product.category === category);

  return (
    <section aria-labelledby="bestsellers" className="shell pb-16 lg:pb-28">
      <SectionHeading
        id="bestsellers"
        title={
          <>
            Bestsellers{" "}
            <Heart aria-hidden="true" className="inline size-[0.72em] -rotate-12 text-primary" strokeWidth={1.5} />
          </>
        }
        text="The pieces everyone keeps coming back for."
        action={<FilterChips label="Filter bestsellers" options={options} value={category} onChange={setCategory} />}
      />
      <ProductGrid products={visible} />
    </section>
  );
}
