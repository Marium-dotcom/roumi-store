import Link from "next/link";
import { Banknote, Mail, MapPin, Phone } from "lucide-react";
import { Bow } from "@/components/brand/decor";
import { Logo } from "@/components/brand/logo";
import { SocialIcon } from "@/components/brand/social-icon";
import { categories } from "@/data/catalog";
import { contact, socials } from "@/data/site";

const columns = [
  ...categories.map((category) => ({
    title: category.name,
    links: category.subcategories.map((item) => ({ label: item.name, href: `/${category.slug}?type=${item.slug}` })),
  })),
  {
    title: "Roumi Store",
    links: [
      { label: "Shop all", href: "/shop" },
      { label: "Special deals", href: "/shop?deals=1" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Account", href: "/account" },
    ],
  },
];

const linkStyle = "inline-flex min-h-11 min-w-11 items-center text-secondary-ink transition-colors hover:text-deep";

export function Footer() {
  return (
    <footer className="bg-blush pb-24 lg:pb-0">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.3fr] lg:py-20">
        <div className="max-lg:col-span-2">
          <Logo size="text-5xl" />
          <p className="mt-6 max-w-64 text-secondary-ink">Accessories and makeup for girls who love the little details.</p>
          <ul className="mt-6 flex gap-2">
            {socials.map(({ name, href }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${name} (opens in a new tab)`}
                  className="grid size-11 place-items-center rounded-full bg-white text-deep transition-colors duration-300 hover:bg-deep hover:text-white"
                >
                  <SocialIcon name={name} className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="mb-3 font-serif text-xl">{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkStyle}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="max-md:order-last max-md:col-span-2">
          <h2 className="mb-3 font-serif text-xl">Say hello</h2>
          <address className="flex flex-col not-italic">
            <a href={`mailto:${contact.email}`} className={`${linkStyle} gap-2.5`}>
              <Mail aria-hidden="true" className="size-4 shrink-0 text-deep" />
              {contact.email}
            </a>
            <a href={`tel:${contact.phone.replaceAll(" ", "")}`} className={`${linkStyle} gap-2.5`}>
              <Phone aria-hidden="true" className="size-4 shrink-0 text-deep" />
              {contact.phone}
            </a>
            <span className="inline-flex min-h-11 items-center gap-2.5 text-secondary-ink">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-deep" />
              {contact.location}
            </span>
          </address>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="shell flex flex-col items-center gap-5 py-7 text-sm text-secondary-ink sm:flex-row sm:justify-between">
          <p className="flex items-center gap-2.5">
            <Bow className="w-5 text-primary" />© Roumi Store. All rights reserved.
          </p>
          <PaymentMethods />
        </div>
      </div>
    </footer>
  );
}

function PaymentMethods() {
  const card = "grid h-9 place-items-center rounded-lg border border-line bg-white px-3";
  return (
    <ul aria-label="Payment methods" className="flex gap-2">
      <li className={card}>
        <span className="text-sm font-extrabold italic tracking-tight text-[#1a1f71]">VISA</span>
      </li>
      <li className={card}>
        <svg viewBox="0 0 38 24" role="img" aria-label="Mastercard" className="h-5">
          <circle cx="13" cy="12" r="10" fill="#eb001b" />
          <circle cx="25" cy="12" r="10" fill="#f79e1b" />
          <path d="M19 4a10 10 0 0 1 0 16 10 10 0 0 1 0-16Z" fill="#ff5f00" />
        </svg>
      </li>
      <li className={`${card} grid-flow-col gap-1.5 text-xs font-semibold text-ink`}>
        <Banknote aria-hidden="true" className="size-4 text-deep" />
        Cash
      </li>
    </ul>
  );
}
