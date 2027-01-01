"use client";

import Link from "next/link";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { openPanel, selectCartCount, useStore } from "@/lib/store";

const iconButton =
  "relative grid size-11 place-items-center rounded-full transition-colors duration-300 hover:bg-soft hover:text-deep";
const iconProps = { "aria-hidden": true, className: "size-5.5", strokeWidth: 1.6 } as const;

function CountBadge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span
      key={count}
      aria-hidden="true"
      className="absolute right-0 top-0.5 grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-deep px-1 text-[0.6875rem] font-bold tabular-nums text-white"
    >
      {count}
    </span>
  );
}

export function MenuButton() {
  return (
    <button type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => openPanel("menu")} className={iconButton}>
      <Menu {...iconProps} />
    </button>
  );
}

export function SearchButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      aria-label="Search"
      aria-haspopup="dialog"
      onClick={() => openPanel("search")}
      className={`${iconButton} ${className}`}
    >
      <Search {...iconProps} />
    </button>
  );
}

export function AccountLink({ className = "" }: { className?: string }) {
  return (
    <Link href="/account" aria-label="Account" className={`${iconButton} ${className}`}>
      <User {...iconProps} />
    </Link>
  );
}

export function WishlistLink() {
  const count = useStore((state) => state.wishlist.length);
  return (
    <Link href="/wishlist" aria-label={`Wishlist, ${count} saved`} className={iconButton}>
      <Heart {...iconProps} />
      <CountBadge count={count} />
    </Link>
  );
}

export function CartButton() {
  const count = useStore(selectCartCount);
  return (
    <button
      type="button"
      aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`}
      aria-haspopup="dialog"
      onClick={() => openPanel("cart")}
      className={iconButton}
    >
      <ShoppingBag {...iconProps} />
      <CountBadge count={count} />
    </button>
  );
}
