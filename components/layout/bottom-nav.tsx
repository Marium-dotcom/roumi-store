"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brush, Gem, Heart, House, User } from "lucide-react";

const items = [
  { label: "Home", href: "/", icon: House },
  { label: "Accessories", href: "/accessories", icon: Gem },
  { label: "Makeup", href: "/makeup", icon: Brush },
  { label: "Wishlist", href: "/wishlist", icon: Heart },
  { label: "Account", href: "/account", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-40 rounded-t-3xl border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-14px_34px_-22px_rgb(199_37_104/0.45)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid h-17 max-w-lg grid-cols-5">
        {items.map(({ label, href, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="group flex h-full flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-medium text-secondary-ink aria-[current=page]:text-deep"
            >
              <span className="grid h-7 w-12 place-items-center rounded-full transition-colors group-aria-[current=page]:bg-soft">
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.7} />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
