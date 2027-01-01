"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CategoryNode } from "@/lib/category-tree";

const MAX_CATEGORIES = 3;

interface MainNavProps {
  categories: CategoryNode[];
}

export function MainNav(props: MainNavProps) {
  return <MainNavLinks {...props} pathname={usePathname()} />;
}

/** Shown while the categories load. The current page isn't known yet either. */
export function MainNavFallback() {
  return <MainNavLinks categories={[]} pathname={null} />;
}

function MainNavLinks({ categories, pathname }: MainNavProps & { pathname: string | null }) {
  // The rest are one click away in the shop. Smaller screens have room for one less.
  const links = [
    { label: "Home", href: "/" },
    ...categories.slice(0, MAX_CATEGORIES).map(({ name, href }) => ({ label: name, href })),
    { label: "Shop all", href: "/shop" },
  ];
  return (
    <nav aria-label="Main">
      <ul className="flex gap-6 xl:gap-9">
        {links.map(({ label, href }, index) => (
          <li
            key={href}
            className={
              index === 0 || index === links.length - 1 ? "shrink-0" : `min-w-0 ${index === MAX_CATEGORIES ? "max-xl:hidden" : ""}`
            }
          >
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="relative block truncate py-3 font-medium transition-colors after:absolute after:inset-x-0 after:bottom-2 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform after:duration-300 hover:text-deep hover:after:scale-x-100 aria-[current=page]:text-deep aria-[current=page]:after:scale-x-100"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
