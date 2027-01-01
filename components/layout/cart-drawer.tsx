"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { DialogPanel, PanelCloseButton } from "@/components/ui/dialog-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { FREE_SHIPPING_THRESHOLD } from "@/data/site";
import { findBagItem, formatPrice, productHref, type BagItem } from "@/lib/products";
import { closePanel, setQuantity, useStore } from "@/lib/store";

interface CartLine {
  item: BagItem;
  quantity: number;
}

export function CartDrawer() {
  const cart = useStore((state) => state.cart);
  const products = useStore((state) => state.products);
  const catalog = useStore((state) => state.catalog);
  const lines = Object.entries(cart).flatMap(([key, quantity]): CartLine[] => {
    const item = findBagItem(products, key);
    return item ? [{ item, quantity }] : [];
  });
  const subtotal = lines.reduce((sum, { item, quantity }) => sum + item.price * quantity, 0);
  const isWaiting = !lines.length && Object.keys(cart).length > 0 && catalog !== "ready";

  return (
    <DialogPanel name="cart" side="right" label="Shopping bag">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-6 pb-4 pt-6">
          <h2 className="font-serif text-3xl">Your bag</h2>
          <PanelCloseButton />
        </div>
        {lines.length ? (
          <>
            <ShippingProgress subtotal={subtotal} />
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {lines.map((line) => (
                <CartRow key={line.item.key} {...line} />
              ))}
            </ul>
            <CartSummary subtotal={subtotal} />
          </>
        ) : isWaiting ? (
          <p role="status" className="grid flex-1 place-items-center px-10 text-center text-secondary-ink">
            {catalog === "loading" ? "One moment…" : "We can’t load your bag right now. It’s still saved on this device."}
          </p>
        ) : (
          <div className="grid flex-1 place-items-center">
            <EmptyState title="Your bag is empty" text="Add a little something pink and it will show up here.">
              <Link
                href="/shop"
                onClick={() => closePanel()}
                className="inline-flex min-h-12 items-center rounded-full bg-deep px-8 font-semibold text-white transition-colors hover:bg-ink"
              >
                Start shopping
              </Link>
            </EmptyState>
          </div>
        )}
      </div>
    </DialogPanel>
  );
}

function ShippingProgress({ subtotal }: { subtotal: number }) {
  // The offer is for orders over the threshold, so the exact amount does not qualify.
  const qualifies = subtotal > FREE_SHIPPING_THRESHOLD;
  return (
    <div className="mx-6 rounded-3xl bg-blush p-4 text-sm">
      <p>
        {qualifies ? (
          "Your order ships free."
        ) : (
          <>
            Add <strong>{formatPrice(FREE_SHIPPING_THRESHOLD + 1 - subtotal)}</strong> more for free shipping.
          </>
        )}
      </p>
      <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className="h-full origin-left rounded-full bg-primary transition-transform duration-500"
          style={{ transform: `scaleX(${Math.min(subtotal / FREE_SHIPPING_THRESHOLD, 1)})` }}
        />
      </div>
    </div>
  );
}

function CartRow({ item, quantity }: CartLine) {
  const { product, color } = item;
  const name = color ? `${product.name}, ${color.name}` : product.name;

  /** Removing a row removes the focused button, so hand focus to the drawer first. */
  function changeQuantity(event: React.MouseEvent, next: number) {
    if (next === 0) event.currentTarget.closest("dialog")?.focus();
    setQuantity(item, next);
  }

  const stepper = "grid size-11 place-items-center text-deep";
  return (
    <li className="flex gap-4 py-5">
      <div className="relative isolate h-28 w-22 shrink-0 overflow-hidden rounded-2xl bg-blush">
        <Image src={item.imageUrl} alt="" fill sizes="88px" className="object-cover mix-blend-multiply" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="break-words font-medium leading-snug">
              <Link href={productHref(product, color)} onClick={() => closePanel()} className="transition-colors hover:text-deep">
                {product.name}
              </Link>
            </h3>
            {color && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-secondary-ink">
                <span aria-hidden="true" style={{ backgroundColor: color.hex }} className="size-3.5 shrink-0 rounded-full border border-ink/15" />
                {color.name}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label={`Remove ${name}`}
            onClick={(event) => changeQuantity(event, 0)}
            className="-mr-3 -mt-2.5 grid size-11 shrink-0 place-items-center rounded-full text-secondary-ink transition-colors hover:text-deep"
          >
            <Trash2 aria-hidden="true" className="size-4.5" strokeWidth={1.7} />
          </button>
        </div>
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center rounded-full border border-line">
            <button
              type="button"
              aria-label={`Remove one ${name}`}
              onClick={(event) => changeQuantity(event, quantity - 1)}
              className={stepper}
            >
              <Minus aria-hidden="true" className="size-4" />
            </button>
            <span aria-live="polite" className="w-6 text-center text-sm font-semibold tabular-nums">
              <span className="sr-only">Quantity: </span>
              {quantity}
            </span>
            <button
              type="button"
              aria-label={`Add one more ${name}`}
              onClick={(event) => changeQuantity(event, quantity + 1)}
              className={stepper}
            >
              <Plus aria-hidden="true" className="size-4" />
            </button>
          </div>
          <p className="font-semibold tabular-nums text-deep">{formatPrice(item.price * quantity)}</p>
        </div>
      </div>
    </li>
  );
}

function CartSummary({ subtotal }: { subtotal: number }) {
  const [notice, setNotice] = useState(false);
  return (
    <div className="border-t border-line p-6">
      <p className="flex items-baseline justify-between">
        <span>Subtotal</span>
        <span className="font-serif text-2xl tabular-nums">{formatPrice(subtotal)}</span>
      </p>
      {/* TODO: connect to a payment provider and link to the real checkout. */}
      <button
        type="button"
        onClick={() => setNotice(true)}
        className="mt-4 min-h-13 w-full rounded-full bg-deep font-semibold text-white transition-colors hover:bg-ink"
      >
        Checkout
      </button>
      <p role="status" className="mt-3 min-h-5 text-center text-sm text-secondary-ink">
        {notice && "Checkout isn’t open yet. Your bag is saved on this device."}
      </p>
    </div>
  );
}
