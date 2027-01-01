import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface Crumb {
  label: string;
  href: string;
}

/** The pages above this one, followed by its own name. */
export function Breadcrumb({ crumbs, current, className = "" }: { crumbs: Crumb[]; current: string; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-secondary-ink">
        {crumbs.map(({ label, href }) => (
          <li key={href} className="flex items-center gap-2">
            <Link href={href} className="inline-flex min-h-11 items-center transition-colors hover:text-deep">
              {label}
            </Link>
            <ChevronRight aria-hidden="true" className="size-4 text-deep" />
          </li>
        ))}
        <li aria-current="page" className="min-w-0 break-words">
          {current}
        </li>
      </ol>
    </nav>
  );
}
