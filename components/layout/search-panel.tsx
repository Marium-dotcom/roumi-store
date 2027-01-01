"use client";

import Image from "next/image";
import { useState } from "react";
import { Search } from "lucide-react";
import { Price } from "@/components/product/price";
import { DialogPanel, PanelCloseButton } from "@/components/ui/dialog-panel";
import { bestsellers, products } from "@/data/catalog";
import { searchProducts } from "@/lib/products";
import { openProduct } from "@/lib/store";

const suggestions = ["Bow", "Lipstick", "Bag", "Palette", "Sunglasses"];

export function SearchPanel() {
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;
  const results = searching ? searchProducts(products, query) : bestsellers.slice(0, 4);

  return (
    <DialogPanel name="search" side="top" label="Search">
      <div className="shell max-h-dvh overflow-y-auto py-5 lg:py-9">
        <form role="search" onSubmit={(event) => event.preventDefault()} className="flex items-center gap-3">
          <label className="flex h-14 min-w-0 flex-1 items-center gap-3 rounded-full bg-blush px-5 ring-deep focus-within:ring-2">
            <Search aria-hidden="true" className="size-5 shrink-0 text-deep" />
            <span className="sr-only">Search products</span>
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="What are you looking for?"
              className="h-full w-full min-w-0 bg-transparent text-lg outline-none placeholder:text-secondary-ink [&::-webkit-search-cancel-button]:hidden"
            />
          </label>
          <PanelCloseButton />
        </form>
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
          {suggestions.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="min-h-11 shrink-0 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-primary hover:text-deep"
            >
              {term}
            </button>
          ))}
        </div>
        <p role="status" className="mb-3 mt-7 font-serif text-xl">
          {!searching
            ? "Loved right now"
            : results.length
              ? `${results.length} ${results.length === 1 ? "match" : "matches"}`
              : `No matches for “${query.trim()}”. Try “bow” or “lipstick”.`}
        </p>
        <ul className="grid gap-1 pb-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
          {results.slice(0, 12).map((product) => (
            <li key={product.id}>
              <button
                type="button"
                onClick={() => openProduct(product.id)}
                className="flex w-full items-center gap-4 rounded-3xl p-2 text-left transition-colors hover:bg-blush"
              >
                <span className="relative isolate h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-blush">
                  <Image src={product.image} alt="" fill sizes="64px" className="object-cover mix-blend-multiply" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.95rem] font-medium leading-snug">{product.name}</span>
                  <Price product={product} className="mt-1 text-sm" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </DialogPanel>
  );
}
