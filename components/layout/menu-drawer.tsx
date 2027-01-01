"use client";

import Link from "next/link";
import { Heart, Search, User } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { DialogPanel, PanelCloseButton } from "@/components/ui/dialog-panel";
import type { CategoryNode } from "@/lib/category-tree";
import { closePanel, openPanel } from "@/lib/store";

const close = () => closePanel();

export function MenuDrawer({ categories }: { categories: CategoryNode[] }) {
  return (
    <DialogPanel name="menu" side="left" label="Menu">
      <div className="flex h-full flex-col overflow-y-auto p-5">
        <div className="flex items-center justify-between">
          <div onClick={close}>
            <Logo />
          </div>
          <PanelCloseButton />
        </div>
        <button
          type="button"
          onClick={() => openPanel("search")}
          className="mt-7 flex min-h-12 items-center gap-3 rounded-full bg-blush px-5 text-secondary-ink"
        >
          <Search aria-hidden="true" className="size-5 text-deep" strokeWidth={1.7} />
          Search Roumi Store
        </button>
        <nav aria-label="Mobile" className="mt-6 flex-1">
          <Link href="/" onClick={close} className="block py-3 font-serif text-3xl">
            Home
          </Link>
          {categories.map((category) => (
            <div key={category.href} className="border-t border-line py-3">
              <Link href={category.href} onClick={close} className="block break-words py-2 font-serif text-3xl">
                {category.name}
              </Link>
              <SubcategoryList categories={category.children} />
            </div>
          ))}
          <Link href="/shop" onClick={close} className="block border-t border-line py-5 font-serif text-3xl">
            Shop all
          </Link>
        </nav>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[
            { label: "Wishlist", href: "/wishlist", icon: Heart },
            { label: "Account", href: "/account", icon: User },
          ].map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={close}
              className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-line font-medium"
            >
              <Icon aria-hidden="true" className="size-4.5 text-deep" strokeWidth={1.7} />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </DialogPanel>
  );
}

function SubcategoryList({ categories, className = "" }: { categories: CategoryNode[]; className?: string }) {
  if (!categories.length) return null;
  return (
    <ul className={className}>
      {categories.map((category) => (
        <li key={category.href}>
          <Link
            href={category.href}
            onClick={close}
            className="flex min-h-11 items-center text-secondary-ink transition-colors hover:text-deep"
          >
            {category.name}
          </Link>
          <SubcategoryList categories={category.children} className="ml-1 border-l border-line pl-4 text-sm" />
        </li>
      ))}
    </ul>
  );
}
