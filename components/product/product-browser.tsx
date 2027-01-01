"use client";

import { useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { defaultFilters, filterProducts, priceOptions, sortOptions, type ProductFilters } from "@/lib/products";
import type { Product } from "@/types/catalog";
import { FilterChips, type ChipOption } from "./filter-chips";
import { ProductGrid } from "./product-grid";

interface BrowserProps {
  products: Product[];
  chips: ChipOption[];
}

/** Filters live in the URL, so a filtered view can be linked, shared and refreshed. */
export function ProductBrowser(props: BrowserProps) {
  const params = useSearchParams();
  const filters: ProductFilters = {
    type: params.get("type") ?? defaultFilters.type,
    price: params.get("price") ?? defaultFilters.price,
    sort: params.get("sort") ?? defaultFilters.sort,
    deals: params.get("deals") === "1",
  };

  function update(patch: Partial<ProductFilters>) {
    const next = { ...filters, ...patch };
    const query = new URLSearchParams();
    if (next.type !== defaultFilters.type) query.set("type", next.type);
    if (next.price !== defaultFilters.price) query.set("price", next.price);
    if (next.sort !== defaultFilters.sort) query.set("sort", next.sort);
    if (next.deals) query.set("deals", "1");
    const search = query.toString();
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
  }

  return <BrowserView {...props} filters={filters} onChange={update} />;
}

/** Prerendered while the query string is unknown. */
export function ProductBrowserFallback(props: BrowserProps) {
  return <BrowserView {...props} filters={defaultFilters} onChange={() => {}} />;
}

function BrowserView({
  products,
  chips,
  filters,
  onChange,
}: BrowserProps & { filters: ProductFilters; onChange: (patch: Partial<ProductFilters>) => void }) {
  const results = filterProducts(products, filters);

  return (
    <div>
      <FilterChips
        label="Filter by type"
        options={[{ value: "all", label: "All" }, ...chips]}
        value={filters.type}
        onChange={(type) => onChange({ type })}
      />
      <div className="mb-8 mt-4 flex flex-wrap items-center gap-3 border-b border-line pb-5 lg:mb-10">
        <p role="status" className="mr-auto text-sm text-secondary-ink">
          {results.length} {results.length === 1 ? "piece" : "pieces"}
        </p>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 pr-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={filters.deals}
            onChange={(event) => onChange({ deals: event.target.checked })}
            className="size-5 accent-deep"
          />
          On sale
        </label>
        <div className="flex w-full gap-3 sm:w-auto">
          <Select label="Price" options={priceOptions} value={filters.price} onChange={(price) => onChange({ price })} />
          <Select label="Sort by" options={sortOptions} value={filters.sort} onChange={(sort) => onChange({ sort })} />
        </div>
      </div>
      {results.length ? (
        <ProductGrid products={results} />
      ) : (
        <EmptyState title="Nothing here just yet" text="Try a different type or price, or start again with everything.">
          <button
            type="button"
            onClick={() => onChange(defaultFilters)}
            className="min-h-12 rounded-full bg-deep px-7 font-semibold text-white transition-colors hover:bg-ink"
          >
            Clear filters
          </button>
        </EmptyState>
      )}
    </div>
  );
}

function Select({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly ChipOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <span className="relative min-w-0 flex-1 sm:flex-none">
      <select
        aria-label={label}
        value={options.some((option) => option.value === value) ? value : options[0].value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full appearance-none rounded-full border border-line bg-white pl-4 pr-10 text-base font-medium transition-colors hover:border-primary sm:text-sm"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-deep" />
    </span>
  );
}
