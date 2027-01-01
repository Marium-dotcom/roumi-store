"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, House, Store, User, type LucideIcon } from "lucide-react";
import type { CategoryNode } from "@/lib/category-tree";

const MAX_CATEGORIES = 2;

interface BottomNavProps {
  categories: CategoryNode[];
}

interface Item {
  label: string;
  href: string;
  /** An icon, or the address of a picture. */
  icon: LucideIcon | string;
}

export function BottomNav(props: BottomNavProps) {
  return <BottomNavLinks {...props} pathname={usePathname()} />;
}

/** Shown while the categories load. The current page isn't known yet either. */
export function BottomNavFallback() {
  return <BottomNavLinks categories={[]} pathname={null} />;
}

function BottomNavLinks({ categories, pathname }: BottomNavProps & { pathname: string | null }) {
  const shown = categories.slice(0, MAX_CATEGORIES);
  const items: Item[] = [
    { label: "Home", href: "/", icon: House },
    ...shown.map(({ name, href, imageUrl }) => ({ label: name, href, icon: imageUrl })),
    ...(shown.length < MAX_CATEGORIES ? [{ label: "Shop all", href: "/shop", icon: Store }] : []),
    { label: "Wishlist", href: "/wishlist", icon: Heart },
    { label: "Account", href: "/account", icon: User },
  ];
  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-40 rounded-t-3xl border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-14px_34px_-22px_rgb(199_37_104/0.45)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid h-17 max-w-lg auto-cols-fr grid-flow-col">
        {items.map(({ label, href, icon: Icon }) => (
          <li key={href} className="min-w-0">
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="group flex h-full flex-col items-center justify-center gap-0.5 px-1 text-[0.6875rem] font-medium text-secondary-ink aria-[current=page]:text-deep"
            >
              <span className="grid h-7 w-12 place-items-center rounded-full transition-colors group-aria-[current=page]:bg-soft">
                {typeof Icon === "string" ? (
                  <Image
                    src={Icon}
                    alt=""
                    width={24}
                    height={24}
                    className="size-6 rounded-full object-cover ring-1 ring-line group-aria-[current=page]:ring-deep"
                  />
                ) : (
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.7} />
                )}
              </span>
              <span className="max-w-full truncate">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
