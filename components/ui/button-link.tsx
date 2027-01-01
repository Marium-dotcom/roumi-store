import Link from "next/link";
import { ArrowRight } from "lucide-react";

const styles = {
  solid: "bg-deep text-white shadow-petal hover:bg-ink",
  light: "bg-white text-deep shadow-petal hover:bg-blush",
};

export function ButtonLink({
  href,
  variant = "solid",
  children,
}: {
  href: string;
  variant?: keyof typeof styles;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`group/button inline-flex min-h-13 items-center gap-3 rounded-full py-3 pl-8 pr-6 font-semibold transition-colors duration-300 ${styles[variant]}`}
    >
      {children}
      <ArrowRight aria-hidden="true" className="size-4.5 transition-transform duration-300 group-hover/button:translate-x-1" />
    </Link>
  );
}
