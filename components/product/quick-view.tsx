"use client";

import Image from "next/image";
import { DialogPanel, PanelCloseButton } from "@/components/ui/dialog-panel";
import { getCategory, getProduct } from "@/data/catalog";
import { useStore } from "@/lib/store";
import { AddToCartButton } from "./add-to-cart-button";
import { Price } from "./price";
import { ProductBadge } from "./product-badge";
import { Stars } from "./stars";
import { WishlistButton } from "./wishlist-button";

export function QuickView() {
  const id = useStore((state) => state.activeProductId);
  const product = id ? getProduct(id) : undefined;
  const type = product && getCategory(product.category).subcategories.find((item) => item.slug === product.type);

  return (
    <DialogPanel name="product" side="center" label={product?.name ?? "Product details"}>
      {product && (
        <div key={product.id} className="grid max-h-[calc(100dvh-2rem)] overflow-y-auto md:grid-cols-2">
          <PanelCloseButton className="absolute right-4 top-4 z-10" />
          <div className="relative isolate aspect-square bg-blush md:aspect-4/5">
            <Image
              src={product.image}
              alt={product.imageAlt}
              fill
              sizes="(min-width: 768px) 430px, 100vw"
              className="object-cover mix-blend-multiply"
            />
            <ProductBadge product={product} className="absolute left-5 top-5" />
          </div>
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
            <p className="text-sm font-medium text-secondary-ink">{type?.name}</p>
            <h2 className="font-serif text-3xl leading-tight sm:text-4xl">{product.name}</h2>
            <Stars rating={product.rating} />
            <Price product={product} className="text-xl" />
            <p className="leading-relaxed text-secondary-ink">{product.description}</p>
            <div className="mt-3 flex items-center gap-3">
              <AddToCartButton id={product.id} name={product.name} variant="full" />
              <WishlistButton id={product.id} name={product.name} className="size-13! shrink-0 border border-line shadow-none!" />
            </div>
          </div>
        </div>
      )}
    </DialogPanel>
  );
}
