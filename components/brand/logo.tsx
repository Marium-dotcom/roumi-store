import Link from "next/link";
import { Bow } from "./decor";

/** Wordmark: the bow replaces the dot of the "i". */
export function Logo({ className = "", size = "text-[2rem] lg:text-[2.35rem]" }: { className?: string; size?: string }) {
  return (
    <Link href="/" aria-label="Roumi Store, home" className={`inline-flex flex-col items-center leading-none ${className}`}>
      <span aria-hidden="true" className={`font-serif font-semibold italic tracking-tight text-primary ${size}`}>
        Roum
        <span className="relative inline-block">
          ı
          <Bow className="absolute -top-[0.06em] left-[62%] w-[0.56em] -translate-x-1/2 rotate-12 text-deep" />
        </span>
      </span>
      <span aria-hidden="true" className="mt-1 pl-[0.5em] text-[0.625rem] font-semibold uppercase tracking-[0.5em]">
        Store
      </span>
    </Link>
  );
}
