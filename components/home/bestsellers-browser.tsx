"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { FilterChips, type ChipOption } from "@/components/product/filter-chips";
import { ProductGrid } from "@/components/product/product-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import type { ProductSummary } from "@/types/product";

interface CategoryTab extends ChipOption {
  productIds: string[];
}

export function BestsellersBrowser({ products, tabs }: { products: ProductSummary[]; tabs: CategoryTab[] }) {
  const [selected, setSelected] = useState("all");
  const tab = tabs.find((item) => item.value === selected);
  const visible = tab ? products.filter((product) => tab.productIds.includes(product.id)) : products;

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
        action={
          tabs.length > 0 && (
            <FilterChips
              label="Filter bestsellers"
              options={[{ value: "all", label: "All" }, ...tabs]}
              value={tab ? selected : "all"}
              onChange={setSelected}
            />
          )
        }
      />
      <ProductGrid products={visible} />
    </section>
  );
}
