import Link from "next/link";

export interface CategoryLink {
  label: string;
  href: string;
  isCurrent?: boolean;
}

/** Looks like FilterChips, but every choice is a page of its own. */
export function CategoryLinks({ links }: { links: CategoryLink[] }) {
  return (
    <nav aria-label="Categories">
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {links.map(({ label, href, isCurrent }) => (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              aria-current={isCurrent ? "page" : undefined}
              className="flex min-h-11 items-center rounded-full border border-line bg-white px-5 text-sm font-medium transition-colors hover:border-primary hover:text-deep aria-[current=page]:border-deep aria-[current=page]:bg-deep aria-[current=page]:text-white"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
