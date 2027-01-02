"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useId } from "react";
import { Bow, Sparkle } from "@/components/brand/decor";
import { SITE_NAME } from "@/lib/category-rules";
import { bagItem, colorName, discountPercent, firstColor, productHref, productTitle, readSlug } from "@/lib/products";
import type { ProductColor, ProductSummary } from "@/types/product";
import { AddToCartButton } from "./add-to-cart-button";
import { Price } from "./price";
import { ProductBadge } from "./product-badge";
import { WishlistButton } from "./wishlist-button";

/**
 * The name, picture, price, description and bag button, which all follow the chosen color.
 * The color is kept in the address, so sharing or reloading the page opens the same one.
 */
export function ProductDetails({ product }: { product: ProductSummary }) {
  const colorSlug = readSlug(usePathname().split("/")[3] ?? "");
  const linkedColor = product.colors.find((item) => item.slug === colorSlug);
  const color = linkedColor ?? firstColor(product);
  const item = bagItem(product, color);
  const soldOut = item.limit === 0;
  const name = color ? colorName(product, color) : product.name;
  const description = color?.description || product.description;

  // Changing the color doesn't load a new page, so the tab's title has to follow here.
  const title = `${productTitle(product, linkedColor)} | ${SITE_NAME}`;
  useEffect(() => {
    document.title = title;
  }, [title]);

  /** Replaces the address instead of adding one, so Back still leaves the product. */
  const chooseColor = (next: ProductColor) => window.history.replaceState(null, "", productHref(product, next));

  return (
    <div className="grid items-start gap-12 pt-8 md:grid-cols-2 md:gap-8 lg:gap-16">
      <div className="relative rounded-[2rem] bg-soft p-2.5 shadow-petal sm:rounded-[2.5rem] sm:p-4 md:sticky md:top-36">
        <div className="relative isolate aspect-4/5 overflow-hidden rounded-[1.4rem] bg-blush sm:rounded-[1.6rem]">
          <Image
            key={item.imageUrl}
            src={item.imageUrl}
            alt={productTitle(product, color?.imageUrl ? color : undefined)}
            fill
            preload
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover mix-blend-multiply"
          />
          <ProductBadge
            soldOut={soldOut}
            discount={discountPercent(item)}
            isNew={product.isNewlyAdded}
            className="absolute left-4 top-4 sm:text-sm"
          />
        </div>
        <Bow className="absolute left-1/2 top-0 w-18 -translate-x-1/2 -translate-y-1/2 text-deep lg:w-24" />
        <Sparkle className="absolute -right-2 bottom-[18%] w-7 animate-twinkle text-primary lg:-right-3.5" />
        <Sparkle className="absolute -left-1.5 top-[30%] w-4 animate-twinkle text-primary [animation-delay:1.2s]" />
      </div>
      {/* A gift tag with lace along the top and bottom. */}
      <div className="min-w-0 text-blush md:mt-6 lg:mt-10">
        <div aria-hidden="true" className="scallop-top [background-repeat:round_no-repeat]" />
        <div className="flex flex-col items-center bg-blush px-5 py-10 text-center text-ink sm:px-8 lg:px-12 lg:py-14">
          <h1 className="max-w-full break-words font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">{name}</h1>
          <div aria-live="polite" className="mt-5">
            <Price pricing={item} className="justify-center text-2xl lg:text-3xl" />
          </div>
          {color && <ColorPicker product={product} chosen={color} onChoose={chooseColor} />}
          <div className="mt-9 flex w-full max-w-md items-center gap-3">
            {soldOut ? (
              <p className="grid min-h-14 w-full min-w-0 place-items-center break-words rounded-full bg-soft px-6 font-semibold text-deep">
                {color ? `${name} is sold out` : "Sold out"}
              </p>
            ) : (
              <AddToCartButton key={item.key} item={item} size="large" />
            )}
            <WishlistButton product={product} className="size-14! shrink-0 border border-line shadow-none!" />
          </div>
          {description && (
            <>
              <div aria-hidden="true" className="mt-10 flex w-full max-w-md items-center gap-4 text-primary">
                <span className="flex-1 border-t-2 border-dotted border-primary/40" />
                <Bow className="w-7" />
                <span className="flex-1 border-t-2 border-dotted border-primary/40" />
              </div>
              <p className="mt-8 w-full max-w-prose whitespace-pre-line break-words text-left leading-relaxed text-secondary-ink">
                {description}
              </p>
            </>
          )}
        </div>
        <div aria-hidden="true" className="scallop-bottom [background-repeat:round_no-repeat]" />
      </div>
    </div>
  );
}

function ColorPicker({
  product,
  chosen,
  onChoose,
}: {
  product: ProductSummary;
  chosen: ProductColor;
  onChoose: (color: ProductColor) => void;
}) {
  // Next.js keeps earlier pages in the document, hidden. Sharing a group with their colors would undo the choice here.
  const group = useId();
  return (
    <fieldset className="mt-8 min-w-0">
      <legend className="mx-auto mb-3 font-medium">{product.colors.length > 1 ? "Pick your color" : "Color"}</legend>
      <div className="flex flex-wrap justify-center gap-2.5">
        {product.colors.map((color, index) => (
          <label
            key={color.id}
            title={colorName(product, color)}
            className="relative grid size-11 cursor-pointer place-items-center rounded-full border-2 border-transparent outline-offset-2 outline-deep transition-colors hover:border-line has-checked:border-deep has-focus-visible:outline-2"
          >
            <input
              type="radio"
              name={group}
              value={color.id}
              checked={color.id === chosen.id}
              onChange={() => onChoose(color)}
              className="sr-only"
            />
            <span className="sr-only">
              {color.name || `${product.name}, color ${index + 1}`}
              {color.stock === 0 && ", sold out"}
            </span>
            <span
              aria-hidden="true"
              style={{ backgroundColor: color.hex }}
              className={`size-8 rounded-full border border-ink/15 ${color.stock === 0 ? "opacity-45" : ""}`}
            />
            {color.stock === 0 && <span aria-hidden="true" className="absolute h-0.5 w-9 -rotate-45 rounded-full bg-ink" />}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
